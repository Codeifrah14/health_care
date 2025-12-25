/**
 * ZK Proof Service
 *
 * Provides zero-knowledge proof operations for privacy-preserving verification.
 */

const ZKProof = require('./ZKProof.js');

class ZKService {
  constructor(blockchain, data) {
    this.blockchain = blockchain;
    this.data = data;
    this.usedNullifiers = new Set(); // Track used nullifiers to prevent replay attacks
    this.proofStore = new Map(); // Store proofs temporarily
  }

  /**
   * Generate consent proof
   */
  async generateConsentProof(patientId, clinicianId, consentType) {
    // Validate inputs
    if (!patientId || !clinicianId || !consentType) {
      throw new Error('patientId, clinicianId, and consentType are required');
    }

    // Get patient data (validate exists)
    const patient = this.data.patients.find(p => p.id === patientId);
    if (!patient) {
      throw new Error(`Patient ${patientId} not found`);
    }

    // Get clinician data (validate exists)
    const clinician = this.data.clinicians.find(c => c.id === clinicianId);
    if (!clinician) {
      throw new Error(`Clinician ${clinicianId} not found`);
    }

    // Search for consent in blockchain
    const consentTransactions = this.blockchain.searchTransactions({
      from: patientId,
      to: clinicianId
    });

    // Find matching consent
    let consentData = null;
    for (const tx of consentTransactions) {
      if (
        tx.data &&
        tx.data.type === 'CONSENT_GRANT' &&
        tx.data.consentType === consentType
      ) {
        // Check not revoked
        const revokeCheck = consentTransactions.find(t =>
          t.data &&
          t.data.type === 'CONSENT_REVOKE' &&
          t.data.consentId === tx.data.consentId
        );

        if (!revokeCheck) {
          consentData = {
            consentId: tx.data.consentId,
            status: 'GRANTED',
            expiresAt: tx.data.expiresAt,
            grantedAt: tx.timestamp
          };
          break;
        }
      }
    }

    if (!consentData) {
      throw new Error('No valid consent found for the specified parameters');
    }

    // Generate ZK proof
    const proof = ZKProof.generateProof(patientId, clinicianId, consentType, consentData);

    // Create public proof (without secrets)
    const publicProof = ZKProof.createPublicProof(proof);

    // Store full proof temporarily (for verification)
    const proofId = proof.nullifier;
    this.proofStore.set(proofId, proof);

    return {
      success: true,
      proofId,
      publicProof,
      fullProof: proof, // Include full proof in response (in production, keep private)
      message: 'Consent proof generated successfully'
    };
  }

  /**
   * Verify consent proof
   */
  async verifyConsentProof(proof, expectedRoot = null) {
    if (!proof) {
      throw new Error('Proof is required');
    }

    // Check if proof has private data or is public-only
    const isFullProof = !!(proof._salt && proof._secret);

    let isValid;
    let verificationResult;

    if (isFullProof) {
      // Full verification with private data
      isValid = ZKProof.verifyProof(proof, expectedRoot);
      verificationResult = { valid: isValid };
    } else {
      // Public verification (without private data)
      verificationResult = ZKProof.verifyPublicProof(proof);
      isValid = verificationResult.valid;
    }

    // Check nullifier hasn't been used
    const nullifierValid = ZKProof.verifyNullifier(proof.nullifier, this.usedNullifiers);

    if (isValid && nullifierValid) {
      // Mark nullifier as used (prevents replay attacks)
      this.usedNullifiers.add(proof.nullifier);
    }

    return {
      success: true,
      valid: isValid && nullifierValid,
      nullifierValid,
      verificationResult,
      verifiedAt: new Date().toISOString()
    };
  }

  /**
   * Generate permission proof
   */
  async generatePermissionProof(userId, permissions) {
    if (!userId || !permissions || !Array.isArray(permissions)) {
      throw new Error('userId and permissions array are required');
    }

    // Validate user exists
    const user = this.data.clinicians.find(c => c.id === userId) ||
                  this.data.patients.find(p => p.id === userId);

    if (!user) {
      throw new Error(`User ${userId} not found`);
    }

    // Create permission data
    const permissionData = {
      userId,
      role: user.specialty || user.role || 'patient',
      validUntil: Date.now() + (30 * 24 * 60 * 60 * 1000), // 30 days
      createdAt: Date.now()
    };

    // Generate ZK proof
    const proof = ZKProof.generatePermissionProof(userId, permissions, permissionData);

    // Create public proof
    const publicProof = ZKProof.createPublicProof(proof);

    // Store proof
    const proofId = proof.nullifier;
    this.proofStore.set(proofId, proof);

    return {
      success: true,
      proofId,
      publicProof,
      fullProof: proof,
      message: 'Permission proof generated successfully'
    };
  }

  /**
   * Verify permission proof
   */
  async verifyPermissionProof(proof, requiredPermissions = []) {
    if (!proof) {
      throw new Error('Proof is required');
    }

    // Verify the proof
    const isValid = ZKProof.verifyPermissionProof(proof, requiredPermissions);

    // Check nullifier
    const nullifierValid = ZKProof.verifyNullifier(proof.nullifier, this.usedNullifiers);

    if (isValid && nullifierValid) {
      this.usedNullifiers.add(proof.nullifier);
    }

    return {
      success: true,
      valid: isValid && nullifierValid,
      nullifierValid,
      hasRequiredPermissions: isValid,
      requiredPermissions,
      verifiedAt: new Date().toISOString()
    };
  }

  /**
   * Get stored proof by ID
   */
  async getProof(proofId) {
    const proof = this.proofStore.get(proofId);
    if (!proof) {
      throw new Error(`Proof ${proofId} not found`);
    }

    return {
      success: true,
      proof
    };
  }

  /**
   * Verify proof against blockchain-stored commitment
   */
  async verifyAgainstBlockchain(proof) {
    // Search blockchain for matching commitments
    const commitmentTxs = this.blockchain.searchTransactions({
      to: 'zk-verification'
    });

    for (const tx of commitmentTxs) {
      if (tx.data && tx.data.type === 'ZK_COMMITMENT') {
        if (tx.data.commitment === proof.commitment) {
          const isValid = ZKProof.verifyPublicProof(proof);

          return {
            success: true,
            valid: isValid.valid,
            blockHash: tx.blockHash,
            blockIndex: tx.blockIndex,
            timestamp: tx.timestamp
          };
        }
      }
    }

    return {
      success: true,
      valid: false,
      message: 'No matching commitment found on blockchain'
    };
  }

  /**
   * Store proof commitment on blockchain
   */
  async storeCommitment(proof, description = '') {
    if (!proof || !proof.commitment) {
      throw new Error('Proof with commitment is required');
    }

    // Create blockchain transaction
    const transaction = this.blockchain.addTransaction({
      from: 'system',
      to: 'zk-verification',
      data: {
        type: 'ZK_COMMITMENT',
        commitment: proof.commitment,
        nullifier: proof.nullifier,
        description,
        timestamp: Date.now()
      }
    });

    return {
      success: true,
      transactionId: transaction.id,
      commitment: proof.commitment
    };
  }

  /**
   * Reset nullifier tracking (for testing)
   */
  resetNullifiers() {
    this.usedNullifiers.clear();
  }
}

module.exports = ZKService;
