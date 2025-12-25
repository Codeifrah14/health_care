/**
 * ZK Proof Controller - API endpoints
 */

const express = require('express');
const ZKService = require('./zkService.js');
const { formatError, formatSuccess } = require('../../utils/helpers.js');

const router = express.Router();

let zkService = null;

router.use((req, res, next) => {
  if (!zkService) {
    zkService = new ZKService(
      req.app.locals.blockchain,
      req.app.locals.data
    );
  }
  next();
});

/**
 * POST /api/zk/consent-proof
 * Generate consent ZK proof
 */
router.post('/consent-proof', async (req, res, next) => {
  try {
    const { patientId, clinicianId, consentType } = req.body;

    if (!patientId || !clinicianId || !consentType) {
      return res.status(400).json(
        formatError(new Error('patientId, clinicianId, and consentType are required'), 400)
      );
    }

    const result = await zkService.generateConsentProof(patientId, clinicianId, consentType);

    res.status(201).json(formatSuccess(result, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/zk/verify-consent
 * Verify consent ZK proof
 */
router.post('/verify-consent', async (req, res, next) => {
  try {
    const { proof, expectedRoot } = req.body;

    if (!proof) {
      return res.status(400).json(
        formatError(new Error('proof is required'), 400)
      );
    }

    const result = await zkService.verifyConsentProof(proof, expectedRoot);

    res.status(200).json(formatSuccess(result, 'Consent proof verification completed'));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/zk/permission-proof
 * Generate permission ZK proof
 */
router.post('/permission-proof', async (req, res, next) => {
  try {
    const { userId, permissions } = req.body;

    if (!userId || !permissions || !Array.isArray(permissions)) {
      return res.status(400).json(
        formatError(new Error('userId and permissions array are required'), 400)
      );
    }

    const result = await zkService.generatePermissionProof(userId, permissions);

    res.status(201).json(formatSuccess(result, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/zk/verify-permission
 * Verify permission ZK proof
 */
router.post('/verify-permission', async (req, res, next) => {
  try {
    const { proof, requiredPermissions } = req.body;

    if (!proof) {
      return res.status(400).json(
        formatError(new Error('proof is required'), 400)
      );
    }

    const result = await zkService.verifyPermissionProof(
      proof,
      requiredPermissions || []
    );

    res.status(200).json(formatSuccess(result, 'Permission proof verification completed'));
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/zk/proof/:proofId
 * Get stored proof by ID
 */
router.get('/proof/:proofId', async (req, res, next) => {
  try {
    const { proofId } = req.params;

    const result = await zkService.getProof(proofId);

    res.status(200).json(formatSuccess(result, 'Proof retrieved'));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/zk/verify-blockchain
 * Verify proof against blockchain-stored commitment
 */
router.post('/verify-blockchain', async (req, res, next) => {
  try {
    const { proof } = req.body;

    if (!proof) {
      return res.status(400).json(
        formatError(new Error('proof is required'), 400)
      );
    }

    const result = await zkService.verifyAgainstBlockchain(proof);

    res.status(200).json(formatSuccess(result, 'Blockchain verification completed'));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/zk/store-commitment
 * Store proof commitment on blockchain
 */
router.post('/store-commitment', async (req, res, next) => {
  try {
    const { proof, description } = req.body;

    if (!proof) {
      return res.status(400).json(
        formatError(new Error('proof is required'), 400)
      );
    }

    const result = await zkService.storeCommitment(proof, description);

    res.status(201).json(formatSuccess(result, 'Commitment stored on blockchain'));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
