import { useState } from 'react'
import { zkApi } from '../services/api'

function ZKProofs() {
  const [activeTab, setActiveTab] = useState('consent')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const [consentForm, setConsentForm] = useState({
    patientId: '',
    clinicianId: '',
    consentType: 'Data Access'
  })

  const [permissionForm, setPermissionForm] = useState({
    userId: '',
    resourceId: '',
    action: 'read'
  })

  const [verifyProofData, setVerifyProofData] = useState('')
  const [generatedProof, setGeneratedProof] = useState(null)

  const handleGenerateConsentProof = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const response = await zkApi.generateConsentProof(consentForm)
      setResult({ success: true, message: response.data.message, data: response.data })
      setGeneratedProof(response.data.data)
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleGeneratePermissionProof = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const response = await zkApi.generatePermissionProof(permissionForm)
      setResult({ success: true, message: response.data.message, data: response.data })
      setGeneratedProof(response.data.data)
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyProof = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const proof = JSON.parse(verifyProofData)
      const response = await zkApi.verifyConsent({ proof })
      setResult({ success: true, message: response.data.message, data: response.data })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="feature-page">
      <h2>Zero-Knowledge Proofs</h2>
      <p className="feature-description">
        Generate privacy-preserving proofs that verify permissions without revealing underlying patient data or identities.
      </p>

      <div className="tabs">
        <div className="tab-buttons">
          <button className={activeTab === 'consent' ? 'active' : ''} onClick={() => setActiveTab('consent')}>Consent Proof</button>
          <button className={activeTab === 'permission' ? 'active' : ''} onClick={() => setActiveTab('permission')}>Permission Proof</button>
          <button className={activeTab === 'verify' ? 'active' : ''} onClick={() => setActiveTab('verify')}>Verify Proof</button>
        </div>

        <div className="tab-content">
          {activeTab === 'consent' && (
            <div className="card">
              <h3>Generate Consent Proof</h3>
              <form onSubmit={handleGenerateConsentProof} className="form">
                <div className="form-group">
                  <label>Patient ID *</label>
                  <input
                    type="text"
                    value={consentForm.patientId}
                    onChange={(e) => setConsentForm({ ...consentForm, patientId: e.target.value })}
                    placeholder="Enter patient identifier"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Clinician ID *</label>
                  <input
                    type="text"
                    value={consentForm.clinicianId}
                    onChange={(e) => setConsentForm({ ...consentForm, clinicianId: e.target.value })}
                    placeholder="Enter clinician identifier"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Consent Type *</label>
                  <select
                    value={consentForm.consentType}
                    onChange={(e) => setConsentForm({ ...consentForm, consentType: e.target.value })}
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
                  {loading ? 'Generating...' : 'Generate Proof'}
                </button>
              </form>

              {generatedProof && (
                <div className="result-box">
                  <p><strong>Proof ID:</strong> <code>{generatedProof.proofId?.substring(0, 16)}...</code></p>
                  <p><strong>Commitment:</strong> <code>{generatedProof.commitment?.substring(0, 20)}...</code></p>
                  <p><strong>Public Proof (share this):</strong></p>
                  <pre className="code-block">{JSON.stringify(generatedProof.publicProof, null, 2)}</pre>
                </div>
              )}
            </div>
          )}

          {activeTab === 'permission' && (
            <div className="card">
              <h3>Generate Permission Proof</h3>
              <form onSubmit={handleGeneratePermissionProof} className="form">
                <div className="form-group">
                  <label>User ID *</label>
                  <input
                    type="text"
                    value={permissionForm.userId}
                    onChange={(e) => setPermissionForm({ ...permissionForm, userId: e.target.value })}
                    placeholder="Enter user identifier"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Resource ID *</label>
                  <input
                    type="text"
                    value={permissionForm.resourceId}
                    onChange={(e) => setPermissionForm({ ...permissionForm, resourceId: e.target.value })}
                    placeholder="Enter resource identifier"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Action *</label>
                  <select
                    value={permissionForm.action}
                    onChange={(e) => setPermissionForm({ ...permissionForm, action: e.target.value })}
                    required
                  >
                    <option value="read">Read</option>
                    <option value="write">Write</option>
                    <option value="delete">Delete</option>
                    <option value="execute">Execute</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Generating...' : 'Generate Proof'}
                </button>
              </form>

              {generatedProof && (
                <div className="result-box">
                  <p><strong>Proof ID:</strong> <code>{generatedProof.proofId?.substring(0, 16)}...</code></p>
                  <p><strong>Commitment:</strong> <code>{generatedProof.commitment?.substring(0, 20)}...</code></p>
                  <p><strong>Public Proof (share this):</strong></p>
                  <pre className="code-block">{JSON.stringify(generatedProof.publicProof, null, 2)}</pre>
                </div>
              )}
            </div>
          )}

          {activeTab === 'verify' && (
            <div className="card">
              <h3>Verify Proof</h3>
              <form onSubmit={handleVerifyProof} className="form">
                <div className="form-group">
                  <label>Proof Data (JSON) *</label>
                  <textarea
                    value={verifyProofData}
                    onChange={(e) => setVerifyProofData(e.target.value)}
                    placeholder="Paste public proof JSON here"
                    rows="8"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify Proof'}
                </button>
              </form>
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

export default ZKProofs
