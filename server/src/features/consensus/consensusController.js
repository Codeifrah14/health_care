/**
 * Consensus Controller - API endpoints
 */

const express = require('express');
const ConsensusService = require('./consensusService.js');
const { formatError, formatSuccess } = require('../../utils/helpers.js');

const router = express.Router();

let consensusService = null;

router.use((req, res, next) => {
  if (!consensusService) {
    consensusService = new ConsensusService(
      req.app.locals.blockchain,
      req.app.locals.nodeManager
    );
  }
  next();
});

router.post('/propose', async (req, res, next) => {
  try {
    const { transactions } = req.body;

    if (!transactions || !Array.isArray(transactions)) {
      return res.status(400).json(
        formatError(new Error('transactions array is required'), 400)
      );
    }

    const result = await consensusService.proposeBlock(transactions);

    res.status(result.success ? 201 : 400).json(
      formatSuccess(result.data, result.message)
    );
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/consensus/mine
 * Mine pending transactions with consensus
 */
router.post('/mine', async (req, res, next) => {
  try {
    const result = await consensusService.minePendingTransactions();

    res.status(result.success ? 201 : 400).json(
      formatSuccess(result.data, result.message)
    );
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/consensus/validate
 * Validate a block proposal
 */
router.post('/validate', async (req, res, next) => {
  try {
    const { blockProposal } = req.body;

    if (!blockProposal) {
      return res.status(400).json(
        formatError(new Error('blockProposal is required'), 400)
      );
    }

    const result = await consensusService.validateBlock(blockProposal);

    res.status(200).json(formatSuccess(result, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/consensus/vote
 * Vote on a block proposal
 */
router.post('/vote', async (req, res, next) => {
  try {
    const { proposalId, isValid } = req.body;

    if (!proposalId || isValid === undefined) {
      return res.status(400).json(
        formatError(new Error('proposalId and isValid are required'), 400)
      );
    }

    const result = await consensusService.voteOnBlock(proposalId, isValid);

    res.status(200).json(formatSuccess(result.data, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/consensus/status
 * Get consensus status
 */
router.get('/status', async (req, res, next) => {
  try {
    const result = await consensusService.getStatus();

    res.status(200).json(formatSuccess(result.data, 'Consensus status retrieved'));
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/consensus/proposal/:proposalId
 * Get proposal details
 */
router.get('/proposal/:proposalId', async (req, res, next) => {
  try {
    const { proposalId } = req.params;

    const result = await consensusService.getProposal(proposalId);

    res.status(200).json(formatSuccess(result.data, 'Proposal retrieved'));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/consensus/sync
 * Synchronize chain with network
 */
router.post('/sync', async (req, res, next) => {
  try {
    const result = await consensusService.syncChain();

    res.status(200).json(formatSuccess(result.data, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/consensus/threshold
 * Set consensus threshold
 */
router.post('/threshold', async (req, res, next) => {
  try {
    const { threshold } = req.body;

    if (threshold === undefined) {
      return res.status(400).json(
        formatError(new Error('threshold is required'), 400)
      );
    }

    const result = await consensusService.setThreshold(threshold);

    res.status(200).json(formatSuccess(result.data, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/consensus/node/add
 * Add network node
 */
router.post('/node/add', async (req, res, next) => {
  try {
    const { nodeId } = req.body;

    if (!nodeId) {
      return res.status(400).json(
        formatError(new Error('nodeId is required'), 400)
      );
    }

    const result = await consensusService.addNode(nodeId);

    res.status(200).json(formatSuccess(result.data, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/consensus/node/remove
 * Remove network node
 */
router.post('/node/remove', async (req, res, next) => {
  try {
    const { nodeId } = req.body;

    if (!nodeId) {
      return res.status(400).json(
        formatError(new Error('nodeId is required'), 400)
      );
    }

    const result = await consensusService.removeNode(nodeId);

    res.status(200).json(formatSuccess(result.data, result.message));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
