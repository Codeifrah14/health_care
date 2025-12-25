/**
 * Consent Contract - Smart Contract for Patient Consent Management
 *
 * This contract manages patient consent grants and revocations.
 * All consent operations create immutable blockchain transactions.
 */

const crypto = require('crypto');

class ConsentContract {
  constructor(blockchain) {
    this.blockchain = blockchain;
    this.consents = new Map(); // In-memory consent state (would be blockchain-queried in production)
  }

  /**
   * Grant consent for a patient to a clinician
   *
   * @param {string} patientId - Patient ID
   * @param {string} clinicianId - Clinician ID
   * @param {string} consentType - Type of consent (e.g., 'Data Access', 'AI Analysis')
   * @param {Object} options - Additional options (expiresAt, purpose, etc.)
   * @returns {Object} Transaction result
   */
  grantConsent(patientId, clinicianId, consentType, options = {}) {
    // Validate inputs
    if (!patientId || !clinicianId || !consentType) {
      throw new Error('Patient ID, Clinician ID, and Consent Type are required');
    }

    // Create consent record
    const consentId = crypto.randomUUID();
    const now = Date.now();
    const expiresAt = options.expiresAt || (now + (365 * 24 * 60 * 60 * 1000)); // Default 1 year

    const consentRecord = {
      consentId,
      patientId,
      clinicianId,
      consentType,
      purpose: options.purpose || 'Healthcare data access',
      grantedAt: now,
      expiresAt,
      status: 'GRANTED',
      revokedAt: null,
      revokedBy: null,
      metadata: options.metadata || {}
    };

    // Store in local state
    this.consents.set(consentId, consentRecord);

    // Create blockchain transaction
    const transaction = this.blockchain.addTransaction({
      from: patientId,
      to: clinicianId,
      data: {
        type: 'CONSENT_GRANT',
        consentId,
        consentType,
        purpose: consentRecord.purpose,
        expiresAt,
        timestamp: now
      }
    });

    return {
      success: true,
      consentId,
      transaction,
      consent: consentRecord
    };
  }

  /**
   * Revoke consent
   *
   * @param {string} consentId - Consent record ID
   * @param {string} revokedBy - ID of entity revoking (patient or authorized party)
   * @returns {Object} Transaction result
   */
  revokeConsent(consentId, revokedBy) {
    // Validate consent exists
    const consent = this.consents.get(consentId);
    if (!consent) {
      throw new Error(`Consent ${consentId} not found`);
    }

    // Check if already revoked
    if (consent.status === 'REVOKED') {
      throw new Error(`Consent ${consentId} is already revoked`);
    }

    // Verify authorization (patient or system can revoke)
    if (revokedBy !== consent.patientId && !revokedBy.startsWith('system')) {
      throw new Error('Only the patient or authorized system can revoke consent');
    }

    // Update consent status
    consent.status = 'REVOKED';
    consent.revokedAt = Date.now();
    consent.revokedBy = revokedBy;

    // Create blockchain transaction
    const transaction = this.blockchain.addTransaction({
      from: consent.patientId,
      to: consent.clinicianId,
      data: {
        type: 'CONSENT_REVOKE',
        consentId,
        consentType: consent.consentType,
        revokedBy,
        timestamp: consent.revokedAt
      }
    });

    return {
      success: true,
      consentId,
      transaction,
      consent
    };
  }

  /**
   * Check if consent exists and is valid
   *
   * @param {string} patientId - Patient ID
   * @param {string} clinicianId - Clinician ID
   * @param {string} consentType - Type of consent to check
   * @returns {boolean} True if valid consent exists
   */
  hasValidConsent(patientId, clinicianId, consentType) {
    const now = Date.now();

    // Search for valid consent
    for (const consent of this.consents.values()) {
      if (
        consent.patientId === patientId &&
        consent.clinicianId === clinicianId &&
        consent.consentType === consentType &&
        consent.status === 'GRANTED' &&
        consent.expiresAt > now
      ) {
        return true;
      }
    }

    // Also check blockchain for historical consents
    const blockchainConsents = this.blockchain.searchTransactions({
      from: patientId,
      to: clinicianId
    });

    for (const tx of blockchainConsents) {
      if (
        tx.data &&
        tx.data.type === 'CONSENT_GRANT' &&
        tx.data.consentType === consentType &&
        tx.data.expiresAt > now
      ) {
        // Verify not revoked
        const revokeCheck = this.blockchain.searchTransactions({
          from: patientId,
          to: clinicianId
        }).find(t =>
          t.data &&
          t.data.type === 'CONSENT_REVOKE' &&
          t.data.consentId === tx.data.consentId
        );

        if (!revokeCheck) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Get consent history for a patient
   *
   * @param {string} patientId - Patient ID
   * @returns {Array} Array of consent records
   */
  getConsentHistory(patientId) {
    const history = [];

    // Get from memory
    for (const consent of this.consents.values()) {
      if (consent.patientId === patientId) {
        history.push(consent);
      }
    }

    // Get from blockchain
    const blockchainTxs = this.blockchain.searchTransactions({ from: patientId });

    for (const tx of blockchainTxs) {
      if (tx.data && (tx.data.type === 'CONSENT_GRANT' || tx.data.type === 'CONSENT_REVOKE')) {
        // Check if not already in history from memory
        if (!history.find(h => h.consentId === tx.data.consentId)) {
          history.push({
            consentId: tx.data.consentId,
            patientId,
            clinicianId: tx.to,
            consentType: tx.data.consentType,
            type: tx.data.type,
            timestamp: tx.timestamp,
            blockHash: tx.blockHash,
            blockIndex: tx.blockIndex
          });
        }
      }
    }

    // Sort by timestamp descending
    return history.sort((a, b) => (b.grantedAt || b.timestamp) - (a.grantedAt || a.timestamp));
  }

  /**
   * Get active consents for a patient
   *
   * @param {string} patientId - Patient ID
   * @returns {Array} Array of active consent records
   */
  getActiveConsents(patientId) {
    const now = Date.now();
    const activeConsents = [];

    // Get from memory
    for (const consent of this.consents.values()) {
      if (
        consent.patientId === patientId &&
        consent.status === 'GRANTED' &&
        consent.expiresAt > now
      ) {
        activeConsents.push(consent);
      }
    }

    return activeConsents;
  }

  /**
   * Get consent by ID
   *
   * @param {string} consentId - Consent ID
   * @returns {Object|null} Consent record or null
   */
  getConsent(consentId) {
    return this.consents.get(consentId) || null;
  }
}

module.exports = ConsentContract;
