/**
 * Consent Service - Service layer for consent management
 *
 * Provides high-level API for consent operations with business logic validation.
 */

const ConsentContract = require('./ConsentContract.js');
const { isValidUUID } = require('../../utils/helpers.js');

class ConsentService {
  constructor(blockchain, data) {
    this.contract = new ConsentContract(blockchain);
    this.data = data;
  }

  /**
   * Grant consent
   */
  async grantConsent(patientId, clinicianId, consentType, options = {}) {
    // Validate patient exists
    const patient = this.data.patients.find(p => p.id === patientId);
    if (!patient) {
      throw new Error(`Patient ${patientId} not found`);
    }

    // Validate clinician exists
    const clinician = this.data.clinicians.find(c => c.id === clinicianId);
    if (!clinician) {
      throw new Error(`Clinician ${clinicianId} not found`);
    }

    // Validate consent type
    const validConsentTypes = ['Data Access', 'AI Analysis', 'Research', 'Treatment', 'Billing'];
    if (!validConsentTypes.includes(consentType)) {
      throw new Error(`Invalid consent type. Must be one of: ${validConsentTypes.join(', ')}`);
    }

    // Check if consent already exists and is active
    const hasExisting = this.contract.hasValidConsent(patientId, clinicianId, consentType);
    if (hasExisting) {
      throw new Error(`Active consent already exists for ${consentType} between patient and clinician`);
    }

    // Grant consent via contract
    const result = this.contract.grantConsent(patientId, clinicianId, consentType, options);

    return {
      success: true,
      message: 'Consent granted successfully',
      data: {
        consentId: result.consentId,
        patient: {
          id: patient.id,
          name: `${patient.firstName} ${patient.lastName}`
        },
        clinician: {
          id: clinician.id,
          name: `${clinician.firstName} ${clinician.lastName}`
        },
        consentType,
        grantedAt: result.consent.grantedAt,
        expiresAt: result.consent.expiresAt,
        transactionId: result.transaction.id
      }
    };
  }

  /**
   * Revoke consent
   */
  async revokeConsent(consentId, revokedBy) {
    // Validate consent ID format
    if (!isValidUUID(consentId)) {
      throw new Error('Invalid consent ID format');
    }

    // Validate consent exists
    const consent = this.contract.getConsent(consentId);
    if (!consent) {
      throw new Error(`Consent ${consentId} not found`);
    }

    // Revoke consent via contract
    const result = this.contract.revokeConsent(consentId, revokedBy);

    return {
      success: true,
      message: 'Consent revoked successfully',
      data: {
        consentId: result.consentId,
        revokedAt: result.consent.revokedAt,
        revokedBy: result.consent.revokedBy,
        transactionId: result.transaction.id
      }
    };
  }

  /**
   * Check consent validity
   */
  async checkConsent(patientId, clinicianId, consentType) {
    // Validate inputs
    if (!isValidUUID(patientId) || !isValidUUID(clinicianId)) {
      throw new Error('Invalid patient or clinician ID format');
    }

    const isValid = this.contract.hasValidConsent(patientId, clinicianId, consentType);

    return {
      success: true,
      data: {
        patientId,
        clinicianId,
        consentType,
        hasValidConsent: isValid,
        checkedAt: new Date().toISOString()
      }
    };
  }

  /**
   * Get consent history
   */
  async getConsentHistory(patientId) {
    // Validate patient ID
    if (!isValidUUID(patientId)) {
      throw new Error('Invalid patient ID format');
    }

    // Validate patient exists
    const patient = this.data.patients.find(p => p.id === patientId);
    if (!patient) {
      throw new Error(`Patient ${patientId} not found`);
    }

    const history = this.contract.getConsentHistory(patientId);

    return {
      success: true,
      data: {
        patientId,
        patientName: `${patient.firstName} ${patient.lastName}`,
        totalRecords: history.length,
        history
      }
    };
  }

  /**
   * Get active consents
   */
  async getActiveConsents(patientId) {
    // Validate patient ID
    if (!isValidUUID(patientId)) {
      throw new Error('Invalid patient ID format');
    }

    // Validate patient exists
    const patient = this.data.patients.find(p => p.id === patientId);
    if (!patient) {
      throw new Error(`Patient ${patientId} not found`);
    }

    const activeConsents = this.contract.getActiveConsents(patientId);

    // Enrich with clinician details
    const enrichedConsents = activeConsents.map(consent => {
      const clinician = this.data.clinicians.find(c => c.id === consent.clinicianId);
      return {
        ...consent,
        clinician: clinician ? {
          id: clinician.id,
          name: `${clinician.firstName} ${clinician.lastName}`,
          specialty: clinician.specialty
        } : null
      };
    });

    return {
      success: true,
      data: {
        patientId,
        patientName: `${patient.firstName} ${patient.lastName}`,
        totalActive: enrichedConsents.length,
        consents: enrichedConsents
      }
    };
  }
}

module.exports = ConsentService;
