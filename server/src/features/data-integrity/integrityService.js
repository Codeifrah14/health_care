
const MerkleTree = require('./MerkleTree.js');
const crypto = require('crypto');

class IntegrityService {
  constructor(blockchain, data) {
    this.blockchain = blockchain;
    this.data = data;
    this.trees = new Map();
  }

  /**
   * Create Merkle tree for a batch of records
   *
   * @param {Array} records 
   * @param {Object} options 
   * @returns {Object} 
   */
  async createMerkleTree(records, options = {}) {
    if (!Array.isArray(records) || records.length === 0) {
      throw new Error('Records must be a non-empty array');
    }

    const tree = new MerkleTree(records);
    const root = tree.getRoot();
    const treeId = crypto.randomUUID();

    this.trees.set(treeId, { tree, records });

    let transaction = null;
    if (options.storeOnChain) {
      transaction = await this.storeRootOnChain(
        root,
        options.description || 'Medical records batch',
        { treeId, recordCount: records.length }
      );
    }

    return {
      success: true,
      treeId,
      root,
      size: tree.getSize(),
      depth: tree.getDepth(),
      recordCount: records.length,
      transaction: transaction ? transaction.data : null
    };
  }

  /**
   * Generate proof for a specific record
   *
   * @param {string} treeId - Tree ID
   * @param {number} index - Record index
   * @returns {Object} Proof object
   */
  async generateProof(treeId, index) {
    const treeData = this.trees.get(treeId);
    if (!treeData) {
      throw new Error(`Tree ${treeId} not found`);
    }

    const { tree, records } = treeData;

    if (index < 0 || index >= records.length) {
      throw new Error('Index out of bounds');
    }

    const proof = tree.getProofByIndex(index);

    return {
      success: true,
      treeId,
      index,
      record: records[index],
      proof,
      root: tree.getRoot()
    };
  }

  /**
   * Generate proof by record data
   *
   * @param {string} treeId - Tree ID
   * @param {Object} record - Record data
   * @returns {Object} Proof object
   */
  async generateProofByRecord(treeId, record) {
    const treeData = this.trees.get(treeId);
    if (!treeData) {
      throw new Error(`Tree ${treeId} not found`);
    }

    const { tree } = treeData;
    const proof = tree.getProof(record);

    return {
      success: true,
      treeId,
      record,
      proof,
      root: tree.getRoot()
    };
  }

  /**
   * Verify record integrity
   *
   * @param {Object} record - Medical record
   * @param {Object} proof - Merkle proof
   * @param {string} root - Expected root hash
   * @returns {Object} Verification result
   */
  async verifyIntegrity(record, proof, root) {
    const isValid = MerkleTree.verifyProof(record, proof, root);

    return {
      success: true,
      valid: isValid,
      record,
      root,
      verifiedAt: new Date().toISOString()
    };
  }

  /**
   * Verify batch of records
   *
   * @param {Array} records - Array of {record, proof, root} objects
   * @returns {Object} Verification results
   */
  async verifyBatch(records) {
    if (!Array.isArray(records) || records.length === 0) {
      throw new Error('Records must be a non-empty array');
    }

    const proofs = records.map(item => ({
      data: item.record,
      proof: item.proof,
      root: item.root
    }));

    const results = MerkleTree.batchVerifyDetailed(proofs);

    return {
      success: true,
      totalRecords: records.length,
      totalVerified: results.totalVerified,
      totalFailed: results.totalFailed,
      allValid: results.totalFailed === 0,
      details: results.details,
      verifiedAt: new Date().toISOString()
    };
  }

  /**
   * Store Merkle root on blockchain
   *
   * @param {string} root - Merkle root hash
   * @param {string} description - Description of what this root represents
   * @param {Object} metadata - Additional metadata
   * @returns {Object} Transaction result
   */
  async storeRootOnChain(root, description, metadata = {}) {
    if (!root) {
      throw new Error('Root hash is required');
    }

    // Create blockchain transaction
    const transaction = this.blockchain.addTransaction({
      from: 'system',
      to: 'integrity-verification',
      data: {
        type: 'MERKLE_ROOT',
        root,
        description,
        metadata,
        timestamp: Date.now()
      }
    });

    return {
      success: true,
      data: {
        root,
        description,
        transactionId: transaction.id,
        timestamp: transaction.timestamp
      }
    };
  }

  /**
   * Get tree information
   *
   * @param {string} treeId - Tree ID
   * @returns {Object} Tree information
   */
  async getTreeInfo(treeId) {
    const treeData = this.trees.get(treeId);
    if (!treeData) {
      throw new Error(`Tree ${treeId} not found`);
    }

    const { tree, records } = treeData;

    return {
      success: true,
      treeId,
      root: tree.getRoot(),
      size: tree.getSize(),
      depth: tree.getDepth(),
      recordCount: records.length
    };
  }

  /**
   * Verify data against blockchain-stored root
   *
   * @param {Object} record - Record to verify
   * @param {Object} proof - Merkle proof
   * @returns {Object} Verification result
   */
  async verifyAgainstBlockchain(record, proof) {
    const rootTransactions = this.blockchain.searchTransactions({
      to: 'integrity-verification'
    });

    for (const tx of rootTransactions) {
      if (tx.data && tx.data.type === 'MERKLE_ROOT') {
        const isValid = MerkleTree.verifyProof(record, proof, tx.data.root);
        if (isValid) {
          return {
            success: true,
            valid: true,
            root: tx.data.root,
            blockHash: tx.blockHash,
            blockIndex: tx.blockIndex,
            description: tx.data.description,
            timestamp: tx.timestamp
          };
        }
      }
    }

    return {
      success: true,
      valid: false,
      message: 'No matching root found on blockchain'
    };
  }
}

module.exports = IntegrityService;
