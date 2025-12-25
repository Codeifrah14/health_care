/**
 * Data Integrity Controller - API endpoints
 */

const express = require('express');
const IntegrityService = require('./integrityService.js');
const { formatError, formatSuccess } = require('../../utils/helpers.js');

const router = express.Router();

let integrityService = null;

router.use((req, res, next) => {
  if (!integrityService) {
    integrityService = new IntegrityService(
      req.app.locals.blockchain,
      req.app.locals.data
    );
  }
  next();
});

/**
 * POST /api/integrity/tree
 * Create Merkle tree from records
 */
router.post('/tree', async (req, res, next) => {
  try {
    const { records, storeOnChain, description } = req.body;

    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json(
        formatError(new Error('records must be a non-empty array'), 400)
      );
    }

    const result = await integrityService.createMerkleTree(records, {
      storeOnChain: storeOnChain || false,
      description
    });

    res.status(201).json(formatSuccess(result, 'Merkle tree created successfully'));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/integrity/proof
 * Generate proof for a record
 */
router.post('/proof', async (req, res, next) => {
  try {
    const { treeId, index, record } = req.body;

    if (!treeId) {
      return res.status(400).json(
        formatError(new Error('treeId is required'), 400)
      );
    }

    let result;
    if (index !== undefined) {
      result = await integrityService.generateProof(treeId, index);
    } else if (record) {
      result = await integrityService.generateProofByRecord(treeId, record);
    } else {
      return res.status(400).json(
        formatError(new Error('Either index or record is required'), 400)
      );
    }

    res.status(200).json(formatSuccess(result, 'Proof generated successfully'));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/integrity/verify
 * Verify record integrity
 */
router.post('/verify', async (req, res, next) => {
  try {
    const { record, proof, root } = req.body;

    if (!record || !proof || !root) {
      return res.status(400).json(
        formatError(new Error('record, proof, and root are required'), 400)
      );
    }

    const result = await integrityService.verifyIntegrity(record, proof, root);

    res.status(200).json(formatSuccess(result, 'Verification completed'));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/integrity/verify-batch
 * Verify batch of records
 */
router.post('/verify-batch', async (req, res, next) => {
  try {
    const { records } = req.body;

    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json(
        formatError(new Error('records must be a non-empty array'), 400)
      );
    }

    const result = await integrityService.verifyBatch(records);

    res.status(200).json(formatSuccess(result, 'Batch verification completed'));
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/integrity/tree/:treeId
 * Get tree information
 */
router.get('/tree/:treeId', async (req, res, next) => {
  try {
    const { treeId } = req.params;

    const result = await integrityService.getTreeInfo(treeId);

    res.status(200).json(formatSuccess(result, 'Tree information retrieved'));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/integrity/verify-blockchain
 * Verify data against blockchain-stored root
 */
router.post('/verify-blockchain', async (req, res, next) => {
  try {
    const { record, proof } = req.body;

    if (!record || !proof) {
      return res.status(400).json(
        formatError(new Error('record and proof are required'), 400)
      );
    }

    const result = await integrityService.verifyAgainstBlockchain(record, proof);

    res.status(200).json(formatSuccess(result, 'Blockchain verification completed'));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
