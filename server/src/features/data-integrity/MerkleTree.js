
const crypto = require('crypto');

class MerkleTree {
  constructor(data = []) {
    this.leaves = [];
    this.root = null;
    this.levels = [];

    if (data.length > 0) {
      this.buildTree(data);
    }
  }

  hash(data) {
    const dataStr = typeof data === 'object' ? JSON.stringify(data) : String(data);
    return crypto.createHash('sha256').update(dataStr).digest('hex');
  }


  buildTree(data) {
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('Data must be a non-empty array');
    }

    this.leaves = data.map(item => this.hash(item));

    let currentLevel = [...this.leaves];
    this.levels = [currentLevel];

    while (currentLevel.length > 1) {
      const newLevel = [];

      for (let i = 0; i < currentLevel.length; i += 2) {
        if (i + 1 < currentLevel.length) {
          newLevel.push(this.hash(currentLevel[i] + currentLevel[i + 1]));
        } else {
          newLevel.push(this.hash(currentLevel[i] + currentLevel[i]));
        }
      }

      this.levels.push(newLevel);
      currentLevel = newLevel;
    }

    this.root = currentLevel[0];
  }


  getRoot() {
    return this.root;
  }

  getProof(data) {
    const dataHash = this.hash(data);
    const index = this.leaves.indexOf(dataHash);

    if (index === -1) {
      throw new Error('Data not found in tree');
    }

    return this.getProofByIndex(index);
  }


  getProofByIndex(index) {
    if (index < 0 || index >= this.leaves.length) {
      throw new Error('Index out of bounds');
    }

    const proof = [];
    let currentIndex = index;

    for (let level = 0; level < this.levels.length - 1; level++) {
      const levelNodes = this.levels[level];
      const isRightNode = currentIndex % 2 === 1;

      let siblingIndex;
      let position;

      if (isRightNode) {
        siblingIndex = currentIndex - 1;
        position = 'left';
      } else {
        siblingIndex = currentIndex + 1;
        position = 'right';
      }

      if (siblingIndex < levelNodes.length) {
        proof.push({
          hash: levelNodes[siblingIndex],
          position
        });
      } else {
        proof.push({
          hash: levelNodes[currentIndex],
          position
        });
      }

      currentIndex = Math.floor(currentIndex / 2);
    }

    return {
      leaf: this.leaves[index],
      index,
      proof
    };
  }

  static verifyProof(data, proof, root) {
    const merkleTree = new MerkleTree([]);
    let hash = merkleTree.hash(data);

    for (const proofElement of proof.proof) {
      if (proofElement.position === 'left') {
        hash = merkleTree.hash(proofElement.hash + hash);
      } else {
        hash = merkleTree.hash(hash + proofElement.hash);
      }
    }

    return hash === root;
  }

  static verifyBatch(proofs) {
    for (const item of proofs) {
      if (!MerkleTree.verifyProof(item.data, item.proof, item.root)) {
        return false;
      }
    }
    return true;
  }

  static batchVerifyDetailed(proofs) {
    const results = {
      totalVerified: 0,
      totalFailed: 0,
      details: []
    };

    for (const item of proofs) {
      const isValid = MerkleTree.verifyProof(item.data, item.proof, item.root);

      results.details.push({
        data: item.data,
        valid: isValid
      });

      if (isValid) {
        results.totalVerified++;
      } else {
        results.totalFailed++;
      }
    }

    return results;
  }

  getLeaves() {
    return [...this.leaves];
  }


  getSize() {
    return this.leaves.length;
  }

  getDepth() {
    return this.levels.length;
  }

  exportTree() {
    return {
      root: this.root,
      depth: this.getDepth(),
      size: this.getSize(),
      leaves: this.leaves,
      levels: this.levels
    };
  }
}

module.exports = MerkleTree;
