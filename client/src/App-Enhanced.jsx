import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import axios from 'axios'
import './App.css'
import { consentApi, integrityApi, zkApi, auditApi, consensusApi } from './services/api'

const API_BASE = '/api'

function App() {
  const [blockchainInfo, setBlockchainInfo] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBlockchainInfo()
  }, [])

  const fetchBlockchainInfo = async () => {
    try {
      const response = await axios.get(`${API_BASE}/blockchain/info`)
      setBlockchainInfo(response.data)
    } catch (error) {
      console.error('Error fetching blockchain info:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Router>
      <div className="app">
        <header className="app-header">
          <div className="container">
            <h1>🏥 AI Health Chains - Blockchain Assessment</h1>
            <nav>
              <Link to="/">Dashboard</Link>
              <Link to="/consent">Consent Management</Link>
              <Link to="/integrity">Data Integrity</Link>
              <Link to="/zk-proofs">ZK Proofs</Link>
              <Link to="/audit">Audit Trail</Link>
              <Link to="/consensus">Consensus</Link>
            </nav>
          </div>
        </header>

        <main className="app-main">
          <div className="container">
            <Routes>
              <Route path="/" element={<Dashboard blockchainInfo={blockchainInfo} loading={loading} refresh={fetchBlockchainInfo} />} />
              <Route path="/consent" element={<ConsentManagement />} />
              <Route path="/integrity" element={<DataIntegrity />} />
              <Route path="/zk-proofs" element={<ZKProofs />} />
              <Route path="/audit" element={<AuditTrail />} />
              <Route path="/consensus" element={<Consensus />} />
            </Routes>
          </div>
        </main>

        <footer className="app-footer">
          <div className="container">
            <p>AI Health Chains - Senior Blockchain Engineer Assessment</p>
          </div>
        </footer>
      </div>
    </Router>
  )
}

function Dashboard({ blockchainInfo, loading, refresh }) {
  return (
    <div className="dashboard">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Blockchain Dashboard</h2>
        <button onClick={refresh} className="btn btn-primary">Refresh</button>
      </div>

      {loading ? (
        <p>Loading blockchain information...</p>
      ) : blockchainInfo ? (
        <div className="info-grid">
          <div className="info-card">
            <h3>Chain Length</h3>
            <p className="large-number">{blockchainInfo.data?.chainLength || 0}</p>
          </div>
          <div className="info-card">
            <h3>Pending Transactions</h3>
            <p className="large-number">{blockchainInfo.data?.pendingTransactions || 0}</p>
          </div>
          <div className="info-card">
            <h3>Difficulty</h3>
            <p className="large-number">{blockchainInfo.data?.difficulty || 0}</p>
          </div>
          <div className="info-card">
            <h3>Mining Reward</h3>
            <p className="large-number">{blockchainInfo.data?.miningReward || 0}</p>
          </div>
        </div>
      ) : (
        <p>Error loading blockchain information</p>
      )}

      <div className="features-overview">
        <h3>Implemented Features</h3>
        <div className="feature-cards">
          <div className="feature-card">
            <h4>✅ Consent Management</h4>
            <p>Smart contract for patient consent with grant/revoke capabilities</p>
          </div>
          <div className="feature-card">
            <h4>✅ Data Integrity</h4>
            <p>Merkle tree implementation for tamper-proof record verification</p>
          </div>
          <div className="feature-card">
            <h4>✅ ZK Proofs</h4>
            <p>Zero-knowledge proof system for privacy-preserving verification</p>
          </div>
          <div className="feature-card">
            <h4>✅ Audit Trail</h4>
            <p>Immutable logging of all system activities on blockchain</p>
          </div>
          <div className="feature-card">
            <h4>✅ Consensus</h4>
            <p>PBFT-inspired consensus mechanism for network agreement</p>
          </div>
        </div>
      </div>
    </div>
  )
}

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

function DataIntegrity() {
  const [activeTab, setActiveTab] = useState('create')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const [records, setRecords] = useState('')
  const [treeId, setTreeId] = useState('')
  const [record ForProof, setRecordForProof] = useState('')
  const [proofData, setProofData] = useState('')
  const [merkleRoot, setMerkleRoot] = useState('')
  const [recordToVerify, setRecordToVerify] = useState('')

  const handleCreateTree = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const recordArray = records.split('\n').filter(r => r.trim())
      const response = await integrityApi.createTree({ records: recordArray })
      setResult({ success: true, message: response.data.message, data: response.data })
      setTreeId(response.data.data?.treeId || '')
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateProof = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const response = await integrityApi.generateProof({ treeId, record: recordForProof })
      setResult({ success: true, message: response.data.message, data: response.data })
      setProofData(JSON.stringify(response.data.data?.proof, null, 2))
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const proof = JSON.parse(proofData)
      const response = await integrityApi.verify({ record: recordToVerify, proof, merkleRoot })
      setResult({ success: true, message: response.data.message, data: response.data })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="feature-page">
      <h2>Data Integrity</h2>
      <p className="feature-description">
        Use Merkle trees to verify data integrity. Generate cryptographic proofs for tamper-proof record validation.
      </p>

      <div className="tabs">
        <div className="tab-buttons">
          <button className={activeTab === 'create' ? 'active' : ''} onClick={() => setActiveTab('create')}>Create Tree</button>
          <button className={activeTab === 'proof' ? 'active' : ''} onClick={() => setActiveTab('proof')}>Generate Proof</button>
          <button className={activeTab === 'verify' ? 'active' : ''} onClick={() => setActiveTab('verify')}>Verify</button>
        </div>

        <div className="tab-content">
          {activeTab === 'create' && (
            <div className="card">
              <h3>Create Merkle Tree</h3>
              <form onSubmit={handleCreateTree} className="form">
                <div className="form-group">
                  <label>Records (one per line) *</label>
                  <textarea
                    value={records}
                    onChange={(e) => setRecords(e.target.value)}
                    placeholder="Enter records, one per line"
                    rows="8"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Tree'}
                </button>
              </form>

              {result?.data?.data && (
                <div className="result-box">
                  <p><strong>Tree ID:</strong> <code>{result.data.data.treeId?.substring(0, 16)}...</code></p>
                  <p><strong>Merkle Root:</strong> <code>{result.data.data.merkleRoot?.substring(0, 20)}...</code></p>
                  <p><strong>Total Leaves:</strong> {result.data.data.totalLeaves}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'proof' && (
            <div className="card">
              <h3>Generate Proof</h3>
              <form onSubmit={handleGenerateProof} className="form">
                <div className="form-group">
                  <label>Tree ID *</label>
                  <input
                    type="text"
                    value={treeId}
                    onChange={(e) => setTreeId(e.target.value)}
                    placeholder="Enter tree ID"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Record *</label>
                  <input
                    type="text"
                    value={recordForProof}
                    onChange={(e) => setRecordForProof(e.target.value)}
                    placeholder="Enter exact record to prove"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Generating...' : 'Generate Proof'}
                </button>
              </form>

              {proofData && (
                <div className="result-box">
                  <p><strong>Proof Data:</strong></p>
                  <pre className="code-block">{proofData}</pre>
                </div>
              )}
            </div>
          )}

          {activeTab === 'verify' && (
            <div className="card">
              <h3>Verify Data Integrity</h3>
              <form onSubmit={handleVerify} className="form">
                <div className="form-group">
                  <label>Record *</label>
                  <input
                    type="text"
                    value={recordToVerify}
                    onChange={(e) => setRecordToVerify(e.target.value)}
                    placeholder="Enter record to verify"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Merkle Root *</label>
                  <input
                    type="text"
                    value={merkleRoot}
                    onChange={(e) => setMerkleRoot(e.target.value)}
                    placeholder="Enter merkle root"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Proof Data (JSON) *</label>
                  <textarea
                    value={proofData}
                    onChange={(e) => setProofData(e.target.value)}
                    placeholder='{"siblings": [...], "path": [...]}'
                    rows="6"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify Integrity'}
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

function Consensus() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [status, setStatus] = useState(null)

  useEffect(() => {
    fetchStatus()
  }, [])

  const fetchStatus = async () => {
    setLoading(true)
    setResult(null)

    try {
      const response = await consensusApi.getStatus()
      setStatus(response.data.data)
      setResult({ success: true, message: 'Status updated' })
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleMine = async () => {
    setLoading(true)
    setResult(null)

    try {
      const response = await consensusApi.mine()
      setResult({ success: true, message: response.data.message })
      fetchStatus()
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleSync = async () => {
    setLoading(true)
    setResult(null)

    try {
      const response = await consensusApi.sync()
      setResult({ success: true, message: response.data.message })
      fetchStatus()
    } catch (error) {
      setResult({ success: false, message: error.response?.data?.error || error.message })
    } finally {
      setLoading(false)
    }
  }

  if (!status) {
    return <div className="feature-page"><p>Loading consensus status...</p></div>
  }

  return (
    <div className="feature-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Consensus Mechanism</h2>
        <button onClick={fetchStatus} className="btn btn-primary" disabled={loading}>
          {loading ? 'Loading...' : 'Refresh Status'}
        </button>
      </div>
      <p className="feature-description">
        PBFT-inspired consensus with Byzantine fault tolerance. Requires 67% agreement from network nodes.
      </p>

      <div className="info-grid">
        <div className="info-card">
          <h3>Total Nodes</h3>
          <p className="large-number">{status.totalNodes}</p>
        </div>
        <div className="info-card">
          <h3>Required Votes</h3>
          <p className="large-number">{status.requiredVotes}</p>
        </div>
        <div className="info-card">
          <h3>Threshold</h3>
          <p className="large-number">{(status.consensusThreshold * 100).toFixed(0)}%</p>
        </div>
        <div className="info-card">
          <h3>Chain Length</h3>
          <p className="large-number">{status.chainLength}</p>
        </div>
      </div>

      <div className="feature-cards">
        <div className="feature-card">
          <h3>Node Information</h3>
          <p><strong>Node ID:</strong> <code>{status.nodeId?.substring(0, 16)}...</code></p>
          <p><strong>Consensus Node Active:</strong> {status.isConsensusNode ? 'Yes' : 'No'}</p>
          <p><strong>Pending Proposals:</strong> {status.pendingProposals || 0}</p>
        </div>

        <div className="feature-card">
          <h3>Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button onClick={handleMine} className="btn btn-primary" disabled={loading}>
              {loading ? 'Processing...' : 'Mine Pending Transactions'}
            </button>
            <button onClick={handleSync} className="btn btn-secondary" disabled={loading}>
              {loading ? 'Processing...' : 'Synchronize Chain'}
            </button>
            <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
              Mining requires consensus from {status.requiredVotes} of {status.totalNodes} nodes
            </p>
          </div>
        </div>
      </div>

      {status.networkNodes && status.networkNodes.length > 0 && (
        <div className="card">
          <h3>Network Nodes</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {status.networkNodes.map((nodeId, idx) => (
              <div key={idx} style={{ padding: '10px', border: '1px solid #e0e0e0', borderRadius: '4px', display: 'flex', justifyContent: 'space-between' }}>
                <code>{nodeId?.substring(0, 20)}...</code>
                <span style={{ color: '#4caf50' }}>Active</span>
              </div>
            ))}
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

export default App
