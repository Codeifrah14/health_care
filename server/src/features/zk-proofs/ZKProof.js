/**
 * Zero-Knowledge Proof Implementation
 *
 * This is a simplified ZK proof system for the assessment.
 * In production, use libraries like circom, snarkjs, or ZoKrates for proper ZK-SNARKs.
 *
 * This implementation demonstrates ZK concepts:
 * - Commitment scheme (hiding data)
 * - Challenge-response protocol
 * - Verification without revealing secrets
 */

const crypto = require('crypto');

class ZKProof {
  /**
   * Generate a ZK proof that proves consent exists without revealing details
   *
   * @param {string} patientId - Patient ID (will be hidden)
   * @param {string} clinicianId - Clinician ID (will be hidden)
   * @param {string} consentType - Consent type (will be hidden)
   * @param {Object} consentData - Actual consent data
   * @returns {Object} ZK proof object
   */
  static generateProof(patientId, clinicianId, consentType, consentData) {
    // Generate random salt for commitment
    const salt = crypto.randomBytes(32).toString('hex');

    // Create commitment to the consent data (hides actual values)
    const secret = JSON.stringify({ patientId, clinicianId, consentType, consentData });
    const commitment = this.hash(secret + salt);

    // Generate challenge
    const challenge = this.hash(commitment + Date.now().toString());

    // Generate response (proof of knowledge without revealing secret)
    const response = this.hash(secret + challenge + salt);

    // Create nullifier (prevents double-spending/reuse while maintaining privacy)
    const nullifier = this.hash(patientId + clinicianId + consentType + 'nullifier');

    return {
      commitment,
      challenge,
      response,
      nullifier,
      timestamp: Date.now(),
      metadata: {
        consentStatus: consentData.status,
        consentExpiry: consentData.expiresAt
      },
      // Store salt privately for verification (in production, this would be handled differently)
      _salt: salt,
      _secret: secret
    };
  }

  /**
   * Verify a ZK proof
   *
   * @param {Object} proof - ZK proof object
   * @param {string} expectedRoot - Expected root/commitment (if applicable)
   * @returns {boolean} True if proof is valid
   */
  static verifyProof(proof, expectedRoot = null) {
    if (!proof || !proof.commitment || !proof.challenge || !proof.response) {
      return false;
    }

    // Verify the response matches the commitment and challenge
    const recomputedResponse = this.hash(proof._secret + proof.challenge + proof._salt);

    if (recomputedResponse !== proof.response) {
      return false;
    }

    // Verify commitment
    const recomputedCommitment = this.hash(proof._secret + proof._salt);

    if (recomputedCommitment !== proof.commitment) {
      return false;
    }

    // Optionally verify against expected root
    if (expectedRoot && proof.commitment !== expectedRoot) {
      return false;
    }

    // Verify proof is not expired (24 hours validity)
    const proofAge = Date.now() - proof.timestamp;
    if (proofAge > 24 * 60 * 60 * 1000) {
      return false;
    }

    return true;
  }

  /**
   * Verify proof without private data (public verification)
   *
   * @param {Object} publicProof - Proof without _salt and _secret
   * @returns {Object} Verification result
   */
  static verifyPublicProof(publicProof) {
    // In a real ZK system, we can verify without secret
    // For this simplified version, we check structure and metadata
    const hasRequiredFields = !!(
      publicProof.commitment &&
      publicProof.challenge &&
      publicProof.response &&
      publicProof.nullifier &&
      publicProof.timestamp
    );

    if (!hasRequiredFields) {
      return {
        valid: false,
        reason: 'Missing required fields'
      };
    }

    // Check proof is not expired
    const proofAge = Date.now() - publicProof.timestamp;
    if (proofAge > 24 * 60 * 60 * 1000) {
      return {
        valid: false,
        reason: 'Proof expired'
      };
    }

    // Check consent metadata
    if (publicProof.metadata) {
      if (publicProof.metadata.consentStatus === 'REVOKED') {
        return {
          valid: false,
          reason: 'Consent has been revoked'
        };
      }

      if (publicProof.metadata.consentExpiry && publicProof.metadata.consentExpiry < Date.now()) {
        return {
          valid: false,
          reason: 'Consent has expired'
        };
      }
    }

    return {
      valid: true,
      nullifier: publicProof.nullifier,
      metadata: publicProof.metadata
    };
  }

  /**
   * Generate proof that user has permission without revealing identity
   *
   * @param {string} userId - User ID to hide
   * @param {Array} permissions - Permissions to prove
   * @param {Object} permissionData - Actual permission data
   * @returns {Object} ZK proof
   */
  static generatePermissionProof(userId, permissions, permissionData) {
    const salt = crypto.randomBytes(32).toString('hex');

    // Create commitment to user and permissions
    const secret = JSON.stringify({ userId, permissions, permissionData });
    const commitment = this.hash(secret + salt);

    // Generate challenge
    const challenge = this.hash(commitment + Date.now().toString());

    // Generate response
    const response = this.hash(secret + challenge + salt);

    // Create permission nullifier (unique per user but doesn't reveal identity)
    const nullifier = this.hash(userId + permissions.join(',') + 'permission-nullifier');

    // Create Merkle root of permissions for efficient verification
    const permissionHashes = permissions.map(p => this.hash(p));
    const permissionRoot = this.merkleRoot(permissionHashes);

    return {
      commitment,
      challenge,
      response,
      nullifier,
      permissionRoot,
      permissionCount: permissions.length,
      timestamp: Date.now(),
      metadata: {
        role: permissionData.role,
        validUntil: permissionData.validUntil
      },
      _salt: salt,
      _secret: secret,
      _permissions: permissions
    };
  }

  /**
   * Verify permission proof
   *
   * @param {Object} proof - Permission proof
   * @param {Array} requiredPermissions - Permissions that must be proven
   * @returns {boolean} True if user has required permissions
   */
  static verifyPermissionProof(proof, requiredPermissions) {
    if (!proof || !proof.commitment || !proof.response) {
      return false;
    }

    // Verify the cryptographic proof
    const recomputedResponse = this.hash(proof._secret + proof.challenge + proof._salt);
    if (recomputedResponse !== proof.response) {
      return false;
    }

    // Verify commitment
    const recomputedCommitment = this.hash(proof._secret + proof._salt);
    if (recomputedCommitment !== proof.commitment) {
      return false;
    }

    // Check if user has all required permissions
    if (requiredPermissions && requiredPermissions.length > 0) {
      const hasAllPermissions = requiredPermissions.every(
        required => proof._permissions.includes(required)
      );

      if (!hasAllPermissions) {
        return false;
      }
    }

    // Verify proof is not expired
    const proofAge = Date.now() - proof.timestamp;
    if (proofAge > 24 * 60 * 60 * 1000) {
      return false;
    }

    // Check metadata validity
    if (proof.metadata && proof.metadata.validUntil) {
      if (Date.now() > proof.metadata.validUntil) {
        return false;
      }
    }

    return true;
  }

  /**
   * Remove private data from proof for public sharing
   *
   * @param {Object} proof - Full proof with private data
   * @returns {Object} Public proof without secrets
   */
  static createPublicProof(proof) {
    const { _salt, _secret, _permissions, ...publicProof } = proof;
    return publicProof;
  }

  /**
   * Hash function (SHA-256)
   *
   * @param {string} data - Data to hash
   * @returns {string} Hex hash
   */
  static hash(data) {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Simple Merkle root calculation
   *
   * @param {Array} hashes - Array of hashes
   * @returns {string} Merkle root
   */
  static merkleRoot(hashes) {
    if (hashes.length === 0) return this.hash('');
    if (hashes.length === 1) return hashes[0];

    let level = [...hashes];
    while (level.length > 1) {
      const newLevel = [];
      for (let i = 0; i < level.length; i += 2) {
        if (i + 1 < level.length) {
          newLevel.push(this.hash(level[i] + level[i + 1]));
        } else {
          newLevel.push(this.hash(level[i] + level[i]));
        }
      }
      level = newLevel;
    }

    return level[0];
  }

  /**
   * Verify nullifier hasn't been used before (prevents double-spending)
   *
   * @param {string} nullifier - Nullifier to check
   * @param {Set} usedNullifiers - Set of used nullifiers
   * @returns {boolean} True if nullifier is unused
   */
  static verifyNullifier(nullifier, usedNullifiers) {
    return !usedNullifiers.has(nullifier);
  }
}

module.exports = ZKProof;
