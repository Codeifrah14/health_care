const AuditLogger = require('./AuditLogger.js');

class AuditService {
  constructor(blockchain, data) {
    this.logger = new AuditLogger(blockchain);
    this.data = data;
  }

  async logDataAccess(accessLog) {
    if (accessLog.actorId) {
      const actor = this.data.clinicians.find(c => c.id === accessLog.actorId) ||
                     this.data.patients.find(p => p.id === accessLog.actorId);

      if (!actor) {
        throw new Error(`Actor ${accessLog.actorId} not found`);
      }
    }

    const result = await this.logger.logDataAccess(accessLog);

    return {
      success: true,
      message: 'Data access logged successfully',
      data: result
    };
  }

  async logConsentChange(consentLog) {
    if (consentLog.patientId) {
      const patient = this.data.patients.find(p => p.id === consentLog.patientId);
      if (!patient) {
        throw new Error(`Patient ${consentLog.patientId} not found`);
      }
    }

    const result = await this.logger.logConsentChange(consentLog);

    return {
      success: true,
      message: 'Consent change logged successfully',
      data: result
    };
  }

  async logAIDiagnostic(aiLog) {
    if (aiLog.modelId) {
      const model = this.data.aiModels.find(m => m.id === aiLog.modelId);
      if (!model) {
        throw new Error(`AI Model ${aiLog.modelId} not found`);
      }
    }

    const result = await this.logger.logAIDiagnostic(aiLog);

    return {
      success: true,
      message: 'AI diagnostic logged successfully',
      data: result
    };
  }

  async logSystemEvent(eventLog) {
    const result = await this.logger.logSystemEvent(eventLog);

    return {
      success: true,
      message: 'System event logged successfully',
      data: result
    };
  }

  async queryLogs(filters) {
    const logs = await this.logger.queryLogs(filters);

    return {
      success: true,
      totalLogs: logs.length,
      filters,
      logs
    };
  }

  async getAuditTrail(resourceId, resourceType) {
    const result = await this.logger.getAuditTrail(resourceId, resourceType);

    return {
      success: true,
      data: result
    };
  }

  async getStatistics(filters = {}) {
    const stats = await this.logger.getStatistics(filters);

    return {
      success: true,
      data: stats
    };
  }
}

module.exports = AuditService;
