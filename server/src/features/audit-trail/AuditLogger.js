const crypto = require('crypto');

class AuditLogger {
  constructor(blockchain) {
    this.blockchain = blockchain;
  }

  /**
   * Log a data access attempt
   *
   * @param {Object} accessLog
   * @param {string} accessLog.actorId
   * @param {string} accessLog.resourceId
   * @param {string} accessLog.resourceType
   * @param {boolean} accessLog.granted
   * @param {string} accessLog.reason
   * @returns {Object}
   */
  async logDataAccess(accessLog) {
    if (!accessLog.actorId || !accessLog.resourceId || !accessLog.resourceType) {
      throw new Error('actorId, resourceId, and resourceType are required');
    }

    if (accessLog.granted === undefined) {
      throw new Error('granted field is required');
    }

    const logId = crypto.randomUUID();
    const timestamp = Date.now();
    const transaction = this.blockchain.addTransaction({
      from: accessLog.actorId,
      to: 'audit-trail',
      data: {
        type: 'AUDIT_DATA_ACCESS',
        logId,
        actorId: accessLog.actorId,
        resourceId: accessLog.resourceId,
        resourceType: accessLog.resourceType,
        granted: accessLog.granted,
        reason: accessLog.reason || (accessLog.granted ? 'Access granted' : 'Access denied'),
        ipAddress: accessLog.ipAddress,
        userAgent: accessLog.userAgent,
        metadata: accessLog.metadata || {},
        timestamp
      }
    });

    return {
      success: true,
      logId,
      transactionId: transaction.id,
      timestamp,
      logged: true
    };
  }

  /**
   * Log a consent change
   *
   * @param {Object} consentLog
   * @param {string} consentLog.consentId
   * @param {string} consentLog.action
   * @param {string} consentLog.actorId
   * @param {string} consentLog.patientId
   * @returns {Object}
   */
  async logConsentChange(consentLog) {
    if (!consentLog.consentId || !consentLog.action || !consentLog.actorId || !consentLog.patientId) {
      throw new Error('consentId, action, actorId, and patientId are required');
    }

    const validActions = ['granted', 'revoked', 'expired', 'updated'];
    if (!validActions.includes(consentLog.action)) {
      throw new Error(`Invalid action. Must be one of: ${validActions.join(', ')}`);
    }

    const logId = crypto.randomUUID();
    const timestamp = Date.now();

    const transaction = this.blockchain.addTransaction({
      from: consentLog.actorId,
      to: 'audit-trail',
      data: {
        type: 'AUDIT_CONSENT_CHANGE',
        logId,
        consentId: consentLog.consentId,
        action: consentLog.action,
        actorId: consentLog.actorId,
        patientId: consentLog.patientId,
        clinicianId: consentLog.clinicianId,
        consentType: consentLog.consentType,
        previousState: consentLog.previousState,
        newState: consentLog.newState,
        reason: consentLog.reason,
        metadata: consentLog.metadata || {},
        timestamp
      }
    });

    return {
      success: true,
      logId,
      transactionId: transaction.id,
      timestamp,
      logged: true
    };
  }

  /**
   * Log an AI diagnostic submission
   *
   * @param {Object} aiLog
   * @param {string} aiLog.modelId
   * @param {string} aiLog.recordId
   * @param {Object} aiLog.result
   * @param {number} aiLog.confidence
   * @returns {Object}
   */
  async logAIDiagnostic(aiLog) {
    if (!aiLog.modelId || !aiLog.recordId || !aiLog.result) {
      throw new Error('modelId, recordId, and result are required');
    }

    const logId = crypto.randomUUID();
    const timestamp = Date.now();

    const transaction = this.blockchain.addTransaction({
      from: aiLog.modelId,
      to: 'audit-trail',
      data: {
        type: 'AUDIT_AI_DIAGNOSTIC',
        logId,
        modelId: aiLog.modelId,
        recordId: aiLog.recordId,
        patientId: aiLog.patientId,
        result: aiLog.result,
        confidence: aiLog.confidence || 0,
        processingTime: aiLog.processingTime,
        version: aiLog.version,
        metadata: aiLog.metadata || {},
        timestamp
      }
    });

    return {
      success: true,
      logId,
      transactionId: transaction.id,
      timestamp,
      logged: true
    };
  }

  /**
   * Log a general system event
   *
   * @param {Object} eventLog
   * @returns {Object}
   */
  async logSystemEvent(eventLog) {
    if (!eventLog.eventType || !eventLog.description) {
      throw new Error('eventType and description are required');
    }

    const logId = crypto.randomUUID();
    const timestamp = Date.now();

    const transaction = this.blockchain.addTransaction({
      from: eventLog.actorId || 'system',
      to: 'audit-trail',
      data: {
        type: 'AUDIT_SYSTEM_EVENT',
        logId,
        eventType: eventLog.eventType,
        description: eventLog.description,
        severity: eventLog.severity || 'info',
        actorId: eventLog.actorId,
        metadata: eventLog.metadata || {},
        timestamp
      }
    });

    return {
      success: true,
      logId,
      transactionId: transaction.id,
      timestamp,
      logged: true
    };
  }

  /**
   * Query audit logs
   *
   * @param {Object} filters
   * @param {string} filters.actorId
   * @param {string} filters.resourceId
   * @param {string} filters.action
   * @param {string} filters.logType
   * @param {Date} filters.startDate
   * @param {Date} filters.endDate
   * @returns {Array}
   */
  async queryLogs(filters = {}) {
    const auditTransactions = this.blockchain.searchTransactions({
      to: 'audit-trail'
    });

    let results = auditTransactions;

    if (filters.actorId) {
      results = results.filter(tx => tx.data && tx.data.actorId === filters.actorId);
    }

    if (filters.resourceId) {
      results = results.filter(tx => tx.data && tx.data.resourceId === filters.resourceId);
    }

    if (filters.action) {
      results = results.filter(tx => tx.data && tx.data.action === filters.action);
    }

    if (filters.logType) {
      results = results.filter(tx => tx.data && tx.data.type === filters.logType);
    }

    if (filters.patientId) {
      results = results.filter(tx => tx.data && tx.data.patientId === filters.patientId);
    }

    if (filters.startDate) {
      const startTime = new Date(filters.startDate).getTime();
      results = results.filter(tx => tx.timestamp >= startTime);
    }

    if (filters.endDate) {
      const endTime = new Date(filters.endDate).getTime();
      results = results.filter(tx => tx.timestamp <= endTime);
    }

    results.sort((a, b) => b.timestamp - a.timestamp);

    return results.map(tx => ({
      logId: tx.data.logId,
      type: tx.data.type,
      timestamp: tx.timestamp,
      blockHash: tx.blockHash,
      blockIndex: tx.blockIndex,
      transactionId: tx.id,
      data: tx.data
    }));
  }

  /**
   * Get audit trail for a specific resource
   *
   * @param {string} resourceId
   * @param {string} resourceType
   * @returns {Array}
   */
  async getAuditTrail(resourceId, resourceType) {
    if (!resourceId) {
      throw new Error('resourceId is required');
    }

    const logs = await this.queryLogs({ resourceId });

    const filtered = resourceType
      ? logs.filter(log => log.data.resourceType === resourceType)
      : logs;

    return {
      resourceId,
      resourceType,
      totalLogs: filtered.length,
      logs: filtered
    };
  }

  /**
   * Get audit statistics
   *
   * @param {Object} filters
   * @returns {Object}
   */
  async getStatistics(filters = {}) {
    const logs = await this.queryLogs(filters);

    const stats = {
      totalLogs: logs.length,
      byType: {},
      accessGranted: 0,
      accessDenied: 0,
      consentChanges: 0,
      aiDiagnostics: 0,
      systemEvents: 0
    };

    for (const log of logs) {
      stats.byType[log.type] = (stats.byType[log.type] || 0) + 1;

      if (log.type === 'AUDIT_DATA_ACCESS') {
        if (log.data.granted) {
          stats.accessGranted++;
        } else {
          stats.accessDenied++;
        }
      } else if (log.type === 'AUDIT_CONSENT_CHANGE') {
        stats.consentChanges++;
      } else if (log.type === 'AUDIT_AI_DIAGNOSTIC') {
        stats.aiDiagnostics++;
      } else if (log.type === 'AUDIT_SYSTEM_EVENT') {
        stats.systemEvents++;
      }
    }

    return stats;
  }
}

module.exports = AuditLogger;
