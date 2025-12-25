import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const blockchainApi = {
  getInfo: () => api.get('/blockchain/info'),
  getChain: () => api.get('/blockchain/chain'),
  mineBlock: () => api.post('/blockchain/mine'),
}

export const consentApi = {
  grant: (data) => api.post('/consent/grant', data),
  revoke: (data) => api.post('/consent/revoke', data),
  check: (patientId, clinicianId, type) =>
    api.get(`/consent/check/${patientId}/${clinicianId}/${type}`),
  getHistory: (patientId) => api.get(`/consent/history/${patientId}`),
  getActive: (patientId) => api.get(`/consent/active/${patientId}`),
}

export const integrityApi = {
  createTree: (data) => api.post('/integrity/tree', data),
  generateProof: (data) => api.post('/integrity/proof', data),
  verify: (data) => api.post('/integrity/verify', data),
  verifyBatch: (data) => api.post('/integrity/verify-batch', data),
  getTree: (treeId) => api.get(`/integrity/tree/${treeId}`),
  verifyBlockchain: (data) => api.post('/integrity/verify-blockchain', data),
}

export const zkApi = {
  generateConsentProof: (data) => api.post('/zk/consent-proof', data),
  verifyConsent: (data) => api.post('/zk/verify-consent', data),
  generatePermissionProof: (data) => api.post('/zk/permission-proof', data),
  verifyPermission: (data) => api.post('/zk/verify-permission', data),
  getProof: (proofId) => api.get(`/zk/proof/${proofId}`),
  verifyBlockchain: (data) => api.post('/zk/verify-blockchain', data),
  storeCommitment: (data) => api.post('/zk/store-commitment', data),
}

export const auditApi = {
  logDataAccess: (data) => api.post('/audit/data-access', data),
  logConsent: (data) => api.post('/audit/consent', data),
  logAIDiagnostic: (data) => api.post('/audit/ai-diagnostic', data),
  logSystemEvent: (data) => api.post('/audit/system-event', data),
  queryLogs: (params) => api.get('/audit/query', { params }),
  getTrail: (resourceId) => api.get(`/audit/trail/${resourceId}`),
  getStatistics: () => api.get('/audit/statistics'),
}

export const consensusApi = {
  propose: (data) => api.post('/consensus/propose', data),
  mine: () => api.post('/consensus/mine'),
  validate: (data) => api.post('/consensus/validate', data),
  vote: (data) => api.post('/consensus/vote', data),
  getStatus: () => api.get('/consensus/status'),
  getProposal: (proposalId) => api.get(`/consensus/proposal/${proposalId}`),
  sync: () => api.post('/consensus/sync'),
  setThreshold: (data) => api.post('/consensus/threshold', data),
  addNode: (data) => api.post('/consensus/node/add', data),
  removeNode: (data) => api.post('/consensus/node/remove', data),
}

export default api
