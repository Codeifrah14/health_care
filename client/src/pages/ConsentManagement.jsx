import { useState } from 'react'
import { consentApi } from '../services/api'

function ConsentManagement() {
  const [activeTab, setActiveTab] = useState('grant')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const [grantForm, setGrantForm] = useState({
    patientId: '',
    clinicianId: '',
    consentType: 'Data Access'
  })

  const [revokeForm, setRevokeForm] = useState({
    consentId: '',
    revokedBy: ''
  })

  const [historyPatientId, setHistoryPatientId] = useState('')
  const [activePatientId, setActivePatientId] = useState('')
  const [history, setHistory] = useState([])
  const [activeConsents, setActiveConsents] = useState([])

  const handleGrantConsent = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const response = await consentApi.grant(grantForm)
      setResult({ success: true, message: response.data.message, data: response.data})
      setGrantForm({ patientId: '', clinicianId: '', consentType: 'Data Access' })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleRevokeConsent = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const response = await consentApi.revoke(revokeForm)
      setResult({ success: true, message: response.data.message })
      setRevokeForm({ consentId: '', revokedBy: '' })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleFetchHistory = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const response = await consentApi.getHistory(historyPatientId)
      setHistory(response.data.data?.consents || [])
      setResult({ success: true, message: `Found ${response.data.data?.consents?.length || 0} records` })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleFetchActive = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const response = await consentApi.getActive(activePatientId)
      setActiveConsents(response.data.data?.consents || [])
      setResult({ success: true, message: `Found ${response.data.data?.consents?.length || 0} active consents` })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="feature-page">
      <h2>Consent Management</h2>
      <p className="feature-description">
        Manage patient consent with blockchain immutability. All consent operations are recorded as permanent transactions.
      </p>

      <div className="tabs">
        <div className="tab-buttons">
          <button className={activeTab === 'grant' ? 'active' : ''} onClick={() => setActiveTab('grant')}>Grant Consent</button>
          <button className={activeTab === 'revoke' ? 'active' : ''} onClick={() => setActiveTab('revoke')}>Revoke Consent</button>
          <button className={activeTab === 'history' ? 'active' : ''} onClick={() => setActiveTab('history')}>Consent History</button>
          <button className={activeTab === 'active' ? 'active' : ''} onClick={() => setActiveTab('active')}>Active Consents</button>
        </div>

        <div className="tab-content">
          {activeTab === 'grant' && (
            <div className="card">
              <h3>Grant New Consent</h3>
              <form onSubmit={handleGrantConsent} className="form">
                <div className="form-group">
                  <label>Patient ID *</label>
                  <input
                    type="text"
                    value={grantForm.patientId}
                    onChange={(e) => setGrantForm({ ...grantForm, patientId: e.target.value })}
                    placeholder="Enter patient identifier"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Clinician ID *</label>
                  <input
                    type="text"
                    value={grantForm.clinicianId}
                    onChange={(e) => setGrantForm({ ...grantForm, clinicianId: e.target.value })}
                    placeholder="Enter clinician identifier"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Consent Type *</label>
                  <select
                    value={grantForm.consentType}
                    onChange={(e) => setGrantForm({ ...grantForm, consentType: e.target.value })}
                    required
                  >
                    <option value="Data Access">Data Access</option>
                    <option value="AI Analysis">AI Analysis</option>
                    <option value="Research">Research</option>
                    <option value="Treatment">Treatment</option>
                    <option value="Billing">Billing</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Processing...' : 'Grant Consent'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'revoke' && (
            <div className="card">
              <h3>Revoke Existing Consent</h3>
              <form onSubmit={handleRevokeConsent} className="form">
                <div className="form-group">
                  <label>Consent ID *</label>
                  <input
                    type="text"
                    value={revokeForm.consentId}
                    onChange={(e) => setRevokeForm({ ...revokeForm, consentId: e.target.value })}
                    placeholder="Enter consent ID to revoke"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Revoked By *</label>
                  <input
                    type="text"
                    value={revokeForm.revokedBy}
                    onChange={(e) => setRevokeForm({ ...revokeForm, revokedBy: e.target.value })}
                    placeholder="Enter your identifier"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-danger" disabled={loading}>
                  {loading ? 'Processing...' : 'Revoke Consent'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="card">
              <h3>Consent History</h3>
              <form onSubmit={handleFetchHistory} className="form inline-form">
                <div className="form-group">
                  <label>Patient ID *</label>
                  <input
                    type="text"
                    value={historyPatientId}
                    onChange={(e) => setHistoryPatientId(e.target.value)}
                    placeholder="Enter patient ID"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Loading...' : 'Fetch History'}
                </button>
              </form>

              {history.length > 0 && (
                <div className="data-table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Consent ID</th>
                        <th>Type</th>
                        <th>Clinician</th>
                        <th>Status</th>
                        <th>Granted At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((consent) => (
                        <tr key={consent.consentId}>
                          <td><code>{consent.consentId?.substring(0, 8)}...</code></td>
                          <td>{consent.consentType}</td>
                          <td><code>{consent.clinicianId?.substring(0, 10)}...</code></td>
                          <td><span className={`status status-${consent.status.toLowerCase()}`}>{consent.status}</span></td>
                          <td>{new Date(consent.grantedAt).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'active' && (
            <div className="card">
              <h3>Active Consents</h3>
              <form onSubmit={handleFetchActive} className="form inline-form">
                <div className="form-group">
                  <label>Patient ID *</label>
                  <input
                    type="text"
                    value={activePatientId}
                    onChange={(e) => setActivePatientId(e.target.value)}
                    placeholder="Enter patient ID"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Loading...' : 'Fetch Active'}
                </button>
              </form>

              {activeConsents.length > 0 && (
                <div className="consent-grid">
                  {activeConsents.map((consent) => (
                    <div key={consent.consentId} className="consent-item">
                      <h4>{consent.consentType}</h4>
                      <p><strong>ID:</strong> <code>{consent.consentId?.substring(0, 12)}...</code></p>
                      <p><strong>Clinician:</strong> <code>{consent.clinicianId?.substring(0, 12)}...</code></p>
                      <p><strong>Granted:</strong> {new Date(consent.grantedAt).toLocaleDateString()}</p>
                      {consent.expiresAt && <p><strong>Expires:</strong> {new Date(consent.expiresAt).toLocaleDateString()}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {result && (
        <div className={`alert ${result.success ? 'alert-success' : 'alert-error'}`}>
          {result.message}
        </div>
      )}
    </div>
  )
}

export default ConsentManagement
