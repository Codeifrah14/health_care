import { useState } from 'react'
import { integrityApi } from '../services/api'

function DataIntegrity() {
  const [activeTab, setActiveTab] = useState('create')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const [records, setRecords] = useState('')
  const [treeId, setTreeId] = useState('')
  const [recordForProof, setRecordForProof] = useState('')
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

export default DataIntegrity
