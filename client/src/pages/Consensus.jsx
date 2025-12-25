import { useState, useEffect } from 'react'
import { consensusApi } from '../services/api'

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

export default Consensus
