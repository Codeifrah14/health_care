/**
 * Consensus Engine - Simplified PBFT-like consensus for permissioned blockchain
 *
 * Implements a voting-based consensus mechanism with Byzantine fault tolerance.
 * Requires 67% agreement from network nodes to accept a new block.
 */

const crypto = require('crypto');

class ConsensusEngine {
  constructor(blockchain, nodeManager) {
    this.blockchain = blockchain;
    this.nodeManager = nodeManager;
    this.pendingValidations = new Map();
    this.consensusThreshold = 0.67; // 67% agreement required (2f+1 where f is max faulty nodes)
    this.blockProposals = new Map();
    this.votes = new Map();
  }

  /**
   * Propose a new block for consensus
   *
   * @param {Array} transactions - Transactions to include in block
   * @returns {Promise<Object>} Consensus result
   */
  async proposeBlock(transactions) {
    if (!transactions || transactions.length === 0) {
      throw new Error('No transactions to propose');
    }

    // Validate all transactions
    for (const tx of transactions) {
      if (!this.blockchain.isValidTransaction(tx)) {
        throw new Error(`Invalid transaction: ${tx.id}`);
      }
    }

    // Create block proposal
    const proposalId = crypto.randomUUID();
    const blockProposal = {
      id: proposalId,
      index: this.blockchain.getChainLength(),
      timestamp: Date.now(),
      transactions,
      previousHash: this.blockchain.getLatestBlock()?.hash || '0',
      proposer: this.nodeManager.getNodeId(),
      nonce: 0
    };

    // Calculate Merkle root
    blockProposal.merkleRoot = this.blockchain.calculateMerkleRoot(transactions);

    // Calculate proposal hash
    blockProposal.hash = this.calculateProposalHash(blockProposal);

    // Store proposal
    this.blockProposals.set(proposalId, blockProposal);
    this.votes.set(proposalId, new Map());

    // Simulate broadcasting to network (in production, this would use network protocol)
    const networkNodes = this.nodeManager.getNetworkNodes();
    const totalNodes = networkNodes.length + 1; // +1 for self

    // Auto-vote for own proposal
    this.voteOnBlock(proposalId, true);

    // Simulate network votes (in production, nodes would independently validate and vote)
    if (totalNodes > 1) {
      for (const nodeId of networkNodes) {
        const isValid = this.validateBlockProposal(blockProposal);
        this.recordVote(proposalId, nodeId, isValid);
      }
    }

    // Check if consensus reached
    const consensusResult = this.checkConsensus(proposalId);

    if (consensusResult.consensus) {
      // Mine the block with proof of work
      blockProposal.hash = this.blockchain.proofOfWork(blockProposal);

      // Add to blockchain
      this.blockchain.chain.push(blockProposal);
      this.blockchain.pendingTransactions = [];
    }

    return {
      success: consensusResult.consensus,
      proposalId,
      blockHash: blockProposal.hash,
      consensus: consensusResult.consensus,
      votes: consensusResult.voteSummary,
      block: consensusResult.consensus ? blockProposal : null
    };
  }

  /**
   * Validate a block proposal
   *
   * @param {Object} blockProposal - Proposed block
   * @returns {boolean} True if block is valid
   */
  validateBlockProposal(blockProposal) {
    // Check block structure
    if (!blockProposal.transactions || !Array.isArray(blockProposal.transactions)) {
      return false;
    }

    if (!blockProposal.previousHash || !blockProposal.merkleRoot) {
      return false;
    }

    // Validate index
    const expectedIndex = this.blockchain.getChainLength();
    if (blockProposal.index !== expectedIndex) {
      return false;
    }

    // Validate previous hash
    const latestBlock = this.blockchain.getLatestBlock();
    if (latestBlock && blockProposal.previousHash !== latestBlock.hash) {
      return false;
    }

    // Validate all transactions
    for (const tx of blockProposal.transactions) {
      if (!this.blockchain.isValidTransaction(tx)) {
        return false;
      }
    }

    // Verify Merkle root
    const calculatedMerkleRoot = this.blockchain.calculateMerkleRoot(blockProposal.transactions);
    if (blockProposal.merkleRoot !== calculatedMerkleRoot) {
      return false;
    }

    return true;
  }

  /**
   * Vote on a block proposal
   *
   * @param {string} proposalId - ID of proposed block
   * @param {boolean} isValid - Whether block is valid
   * @returns {Object} Vote object
   */
  voteOnBlock(proposalId, isValid) {
    const nodeId = this.nodeManager.getNodeId();

    const vote = {
      proposalId,
      nodeId,
      isValid,
      timestamp: Date.now(),
      signature: this.signVote(proposalId, isValid, nodeId)
    };

    this.recordVote(proposalId, nodeId, isValid);

    return vote;
  }

  /**
   * Record a vote from a node
   *
   * @param {string} proposalId - Proposal ID
   * @param {string} nodeId - Node ID
   * @param {boolean} isValid - Vote value
   */
  recordVote(proposalId, nodeId, isValid) {
    if (!this.votes.has(proposalId)) {
      this.votes.set(proposalId, new Map());
    }

    const proposalVotes = this.votes.get(proposalId);
    proposalVotes.set(nodeId, isValid);
  }

  /**
   * Check if consensus has been reached
   *
   * @param {string} proposalId - Proposal ID
   * @returns {Object} Consensus status
   */
  checkConsensus(proposalId) {
    const proposalVotes = this.votes.get(proposalId);

    if (!proposalVotes) {
      return { consensus: false, reason: 'No votes found' };
    }

    const networkNodes = this.nodeManager.getNetworkNodes();
    const totalNodes = networkNodes.length + 1; // +1 for self

    const votes = Array.from(proposalVotes.values());
    const positiveVotes = votes.filter(v => v === true).length;
    const negativeVotes = votes.filter(v => v === false).length;

    const positiveRatio = positiveVotes / totalNodes;
    const consensus = positiveRatio >= this.consensusThreshold;

    return {
      consensus,
      voteSummary: {
        totalNodes,
        positiveVotes,
        negativeVotes,
        positiveRatio,
        threshold: this.consensusThreshold,
        required: Math.ceil(totalNodes * this.consensusThreshold)
      }
    };
  }

  /**
   * Synchronize blockchain with network
   *
   * @returns {Promise<Object>} Sync result
   */
  async synchronize() {
    // In production, this would fetch chains from all nodes and select longest valid chain
    const networkNodes = this.nodeManager.getNetworkNodes();

    const syncResult = {
      synchronized: true,
      nodesContacted: networkNodes.length,
      currentChainLength: this.blockchain.getChainLength(),
      message: 'Blockchain synchronized with network'
    };

    return syncResult;
  }

  /**
   * Get consensus status
   *
   * @returns {Object} Status information
   */
  getConsensusStatus() {
    const networkNodes = this.nodeManager.getNetworkNodes();
    const totalNodes = networkNodes.length + 1;

    return {
      nodeId: this.nodeManager.getNodeId(),
      totalNodes,
      networkNodes,
      consensusThreshold: this.consensusThreshold,
      requiredVotes: Math.ceil(totalNodes * this.consensusThreshold),
      isConsensusNode: this.nodeManager.isConsensusNodeActive(),
      chainLength: this.blockchain.getChainLength(),
      pendingProposals: this.blockProposals.size
    };
  }

  /**
   * Calculate hash for block proposal
   *
   * @param {Object} proposal - Block proposal
   * @returns {string} Hash
   */
  calculateProposalHash(proposal) {
    const data = JSON.stringify({
      index: proposal.index,
      timestamp: proposal.timestamp,
      transactions: proposal.transactions,
      previousHash: proposal.previousHash,
      merkleRoot: proposal.merkleRoot,
      proposer: proposal.proposer
    });

    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Sign a vote (simplified signature)
   *
   * @param {string} proposalId - Proposal ID
   * @param {boolean} isValid - Vote value
   * @param {string} nodeId - Node ID
   * @returns {string} Signature
   */
  signVote(proposalId, isValid, nodeId) {
    const data = `${proposalId}:${isValid}:${nodeId}`;
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Set consensus threshold
   *
   * @param {number} threshold - Threshold (0-1)
   */
  setConsensusThreshold(threshold) {
    if (threshold < 0.5 || threshold > 1) {
      throw new Error('Threshold must be between 0.5 and 1');
    }
    this.consensusThreshold = threshold;
  }

  /**
   * Get proposal by ID
   *
   * @param {string} proposalId - Proposal ID
   * @returns {Object|null} Proposal or null
   */
  getProposal(proposalId) {
    return this.blockProposals.get(proposalId) || null;
  }

  /**
   * Get votes for a proposal
   *
   * @param {string} proposalId - Proposal ID
   * @returns {Object} Votes
   */
  getProposalVotes(proposalId) {
    const votes = this.votes.get(proposalId);
    if (!votes) {
      return { totalVotes: 0, votes: [] };
    }

    const voteArray = Array.from(votes.entries()).map(([nodeId, isValid]) => ({
      nodeId,
      isValid
    }));

    return {
      totalVotes: voteArray.length,
      votes: voteArray
    };
  }
}

module.exports = ConsensusEngine;
