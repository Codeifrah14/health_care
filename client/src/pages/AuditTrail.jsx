import { useState } from 'react'
import { auditApi } from '../services/api'

function AuditTrail() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [logs, setLogs] = useState([])
  const [stats, setStats] = useState(null)

  const [filters, setFilters] = useState({
    actorId: '',
    resourceId: '',
    patientId: ''
  })

  const handleQueryLogs = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const activeFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v)
      )
      const response = await auditApi.queryLogs(activeFilters)
      setLogs(response.data.logs || [])
      setResult({ success: true, message: `Found ${response.data.totalLogs} logs` })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleFetchStatistics = async () => {
    setLoading(true)
    setResult(null)

    try {
      const response = await auditApi.getStatistics()
      setStats(response.data.data)
      setResult({ success: true, message: 'Statistics retrieved' })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="feature-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Audit Trail</h2>
        <button onClick={handleFetchStatistics} className="btn btn-primary" disabled={loading}>
          {loading ? 'Loading...' : 'View Statistics'}
        </button>
      </div>
      <p className="feature-description">
        Immutable audit logging of all system activities. All logs are stored as permanent blockchain transactions.
      </p>

      {stats && (
        <div className="info-grid">
          <div className="info-card">
            <h3>Total Logs</h3>
            <p className="large-number">{stats.totalLogs}</p>
          </div>
          <div className="info-card">
            <h3>Access Granted</h3>
            <p className="large-number">{stats.accessGranted}</p>
          </div>
          <div className="info-card">
            <h3>Access Denied</h3>
            <p className="large-number">{stats.accessDenied}</p>
          </div>
          <div className="info-card">
            <h3>Consent Changes</h3>
            <p className="large-number">{stats.consentChanges}</p>
          </div>
        </div>
      )}

      <div className="card">
        <h3>Query Audit Logs</h3>
        <form onSubmit={handleQueryLogs} className="form">
          <div className="form-row">
            <div className="form-group">
              <label>Actor ID</label>
              <input
                type="text"
                value={filters.actorId}
                onChange={(e) => setFilters({ ...filters, actorId: e.target.value })}
                placeholder="Filter by actor"
              />
            </div>
            <div className="form-group">
              <label>Resource ID</label>
              <input
                type="text"
                value={filters.resourceId}
                onChange={(e) => setFilters({ ...filters, resourceId: e.target.value })}
                placeholder="Filter by resource"
              />
            </div>
            <div className="form-group">
              <label>Patient ID</label>
              <input
                type="text"
                value={filters.patientId}
                onChange={(e) => setFilters({ ...filters, patientId: e.target.value })}
                placeholder="Filter by patient"
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Querying...' : 'Query Logs'}
          </button>
        </form>
      </div>

      {logs.length > 0 && (
        <div className="card">
          <h3>Audit Logs ({logs.length})</h3>
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Actor</th>
                  <th>Resource</th>
                  <th>Timestamp</th>
                  <th>Block</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, idx) => (
                  <tr key={`${log.logId}-${idx}`}>
                    <td><code>{log.type?.replace('AUDIT_', '')}</code></td>
                    <td>{log.data?.actorId ? <code>{log.data.actorId.substring(0, 10)}...</code> : '-'}</td>
                    <td>{log.data?.resourceId ? <code>{log.data.resourceId.substring(0, 10)}...</code> : '-'}</td>
                    <td>{new Date(log.timestamp).toLocaleString()}</td>
                    <td><code>{log.blockIndex}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {result && (
        <div className={`alert ${result.success ? 'alert-success' : 'alert-error'}`}>
          {result.message}
        </div>
      )}
    </div>
  )
}

export default AuditTrail
