/**
 * Audit Controller - API endpoints
 */

const express = require('express');
const AuditService = require('./auditService.js');
const { formatError, formatSuccess } = require('../../utils/helpers.js');

const router = express.Router();

let auditService = null;

router.use((req, res, next) => {
  if (!auditService) {
    auditService = new AuditService(
      req.app.locals.blockchain,
      req.app.locals.data
    );
  }
  next();
});

/**
 * POST /api/audit/data-access
 * Log data access
 */
router.post('/data-access', async (req, res, next) => {
  try {
    const accessLog = req.body;

    if (!accessLog.actorId || !accessLog.resourceId || !accessLog.resourceType) {
      return res.status(400).json(
        formatError(new Error('actorId, resourceId, and resourceType are required'), 400)
      );
    }

    if (accessLog.granted === undefined) {
      return res.status(400).json(
        formatError(new Error('granted field is required'), 400)
      );
    }

    const result = await auditService.logDataAccess(accessLog);

    res.status(201).json(formatSuccess(result.data, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/audit/consent
 * Log consent change
 */
router.post('/consent', async (req, res, next) => {
  try {
    const consentLog = req.body;

    if (!consentLog.consentId || !consentLog.action || !consentLog.actorId || !consentLog.patientId) {
      return res.status(400).json(
        formatError(new Error('consentId, action, actorId, and patientId are required'), 400)
      );
    }

    const result = await auditService.logConsentChange(consentLog);

    res.status(201).json(formatSuccess(result.data, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/audit/ai-diagnostic
 * Log AI diagnostic
 */
router.post('/ai-diagnostic', async (req, res, next) => {
  try {
    const aiLog = req.body;

    if (!aiLog.modelId || !aiLog.recordId || !aiLog.result) {
      return res.status(400).json(
        formatError(new Error('modelId, recordId, and result are required'), 400)
      );
    }

    const result = await auditService.logAIDiagnostic(aiLog);

    res.status(201).json(formatSuccess(result.data, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/audit/system-event
 * Log system event
 */
router.post('/system-event', async (req, res, next) => {
  try {
    const eventLog = req.body;

    if (!eventLog.eventType || !eventLog.description) {
      return res.status(400).json(
        formatError(new Error('eventType and description are required'), 400)
      );
    }

    const result = await auditService.logSystemEvent(eventLog);

    res.status(201).json(formatSuccess(result.data, result.message));
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/audit/query
 * Query audit logs
 */
router.get('/query', async (req, res, next) => {
  try {
    const filters = {
      actorId: req.query.actorId,
      resourceId: req.query.resourceId,
      action: req.query.action,
      logType: req.query.logType,
      patientId: req.query.patientId,
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key =>
      filters[key] === undefined && delete filters[key]
    );

    const result = await auditService.queryLogs(filters);

    res.status(200).json(formatSuccess(result, 'Audit logs retrieved'));
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/audit/trail/:resourceId
 * Get audit trail for resource
 */
router.get('/trail/:resourceId', async (req, res, next) => {
  try {
    const { resourceId } = req.params;
    const { resourceType } = req.query;

    const result = await auditService.getAuditTrail(resourceId, resourceType);

    res.status(200).json(formatSuccess(result.data, 'Audit trail retrieved'));
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/audit/statistics
 * Get audit statistics
 */
router.get('/statistics', async (req, res, next) => {
  try {
    const filters = {
      actorId: req.query.actorId,
      patientId: req.query.patientId,
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key =>
      filters[key] === undefined && delete filters[key]
    );

    const result = await auditService.getStatistics(filters);

    res.status(200).json(formatSuccess(result.data, 'Audit statistics retrieved'));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
