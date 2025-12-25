/**
 * Consensus Service
 *
 * Provides high-level consensus operations for blockchain network.
 */

const ConsensusEngine = require('./ConsensusEngine.js');

class ConsensusService {
  constructor(blockchain, nodeManager) {
    this.engine = new ConsensusEngine(blockchain, nodeManager);
    this.blockchain = blockchain;
    this.nodeManager = nodeManager;
  }

  /**
   * Propose block
   */
  async proposeBlock(transactions) {
    if (!transactions || !Array.isArray(transactions)) {
      throw new Error('Transactions must be an array');
    }

    if (transactions.length === 0) {
      throw new Error('No transactions provided');
    }

    const result = await this.engine.proposeBlock(transactions);

    return {
      success: result.success,
      message: result.consensus ? 'Block accepted by consensus' : 'Block rejected by consensus',
      data: result
    };
  }

  /**
   * Mine pending transactions with consensus
   */
  async minePendingTransactions() {
    const pendingTransactions = this.blockchain.pendingTransactions;

    if (pendingTransactions.length === 0) {
      throw new Error('No pending transactions to mine');
    }

    const result = await this.engine.proposeBlock(pendingTransactions);

    return {
      success: result.success,
      message: result.consensus ? 'Transactions mined successfully' : 'Consensus not reached',
      data: result
    };
  }

  /**
   * Validate block
   */
  async validateBlock(blockProposal) {
    if (!blockProposal) {
      throw new Error('Block proposal is required');
    }

    const isValid = this.engine.validateBlockProposal(blockProposal);

    return {
      success: true,
      valid: isValid,
      message: isValid ? 'Block is valid' : 'Block is invalid'
    };
  }

  /**
   * Vote on block
   */
  async voteOnBlock(proposalId, isValid) {
    if (!proposalId) {
      throw new Error('Proposal ID is required');
    }

    if (isValid === undefined) {
      throw new Error('Vote (isValid) is required');
    }

    const vote = this.engine.voteOnBlock(proposalId, isValid);

    return {
      success: true,
      message: 'Vote recorded',
      data: vote
    };
  }

  /**
   * Get consensus status
   */
  async getStatus() {
    const status = this.engine.getConsensusStatus();

    return {
      success: true,
      data: status
    };
  }

  /**
   * Get proposal details
   */
  async getProposal(proposalId) {
    const proposal = this.engine.getProposal(proposalId);

    if (!proposal) {
      throw new Error(`Proposal ${proposalId} not found`);
    }

    const votes = this.engine.getProposalVotes(proposalId);

    return {
      success: true,
      data: {
        proposal,
        votes
      }
    };
  }

  /**
   * Sync chain
   */
  async syncChain() {
    const result = await this.engine.synchronize();

    return {
      success: true,
      message: 'Blockchain synchronized',
      data: result
    };
  }

  /**
   * Set consensus threshold
   */
  async setThreshold(threshold) {
    if (typeof threshold !== 'number') {
      throw new Error('Threshold must be a number');
    }

    this.engine.setConsensusThreshold(threshold);

    return {
      success: true,
      message: 'Consensus threshold updated',
      data: { threshold }
    };
  }

  /**
   * Add network node
   */
  async addNode(nodeId) {
    if (!nodeId) {
      throw new Error('Node ID is required');
    }

    const added = this.nodeManager.addNode(nodeId);

    return {
      success: added,
      message: added ? 'Node added to network' : 'Node already exists or is self',
      data: {
        nodeId,
        totalNodes: this.nodeManager.getNodeCount()
      }
    };
  }

  /**
   * Remove network node
   */
  async removeNode(nodeId) {
    if (!nodeId) {
      throw new Error('Node ID is required');
    }

    const removed = this.nodeManager.removeNode(nodeId);

    return {
      success: removed,
      message: removed ? 'Node removed from network' : 'Node not found',
      data: {
        nodeId,
        totalNodes: this.nodeManager.getNodeCount()
      }
    };
  }
}

module.exports = ConsensusService;
