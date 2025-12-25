/**
 * Consent Controller - API endpoints for consent management
 */

const express = require('express');
const ConsentService = require('./consentService.js');
const { formatError, formatSuccess } = require('../../utils/helpers.js');

const router = express.Router();

let consentService = null;

// Middleware to initialize service
router.use((req, res, next) => {
  if (!consentService) {
    consentService = new ConsentService(
      req.app.locals.blockchain,
      req.app.locals.data
    );
  }
  next();
});

/**
 * POST /api/consent/grant
 * Grant consent
 */
router.post('/grant', async (req, res, next) => {
  try {
    const { patientId, clinicianId, consentType, options } = req.body;

    // Validate required fields
    if (!patientId || !clinicianId || !consentType) {
      return res.status(400).json(
        formatError(new Error('patientId, clinicianId, and consentType are required'), 400)
      );
    }

    const result = await consentService.grantConsent(patientId, clinicianId, consentType, options || {});

    res.status(201).json(formatSuccess(result.data, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/consent/revoke
 * Revoke consent
 */
router.post('/revoke', async (req, res, next) => {
  try {
    const { consentId, revokedBy } = req.body;

    if (!consentId || !revokedBy) {
      return res.status(400).json(
        formatError(new Error('consentId and revokedBy are required'), 400)
      );
    }

    const result = await consentService.revokeConsent(consentId, revokedBy);

    res.status(200).json(formatSuccess(result.data, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/consent/check/:patientId/:clinicianId/:type
 * Check if consent exists and is valid
 */
router.get('/check/:patientId/:clinicianId/:type', async (req, res, next) => {
  try {
    const { patientId, clinicianId, type } = req.params;

    const result = await consentService.checkConsent(patientId, clinicianId, type);

    res.status(200).json(formatSuccess(result.data, 'Consent check completed'));
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/consent/history/:patientId
 * Get consent history for a patient
 */
router.get('/history/:patientId', async (req, res, next) => {
  try {
    const { patientId } = req.params;

    const result = await consentService.getConsentHistory(patientId);

    res.status(200).json(formatSuccess(result.data, 'Consent history retrieved'));
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/consent/active/:patientId
 * Get active consents for a patient
 */
router.get('/active/:patientId', async (req, res, next) => {
  try {
    const { patientId } = req.params;

    const result = await consentService.getActiveConsents(patientId);

    res.status(200).json(formatSuccess(result.data, 'Active consents retrieved'));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
