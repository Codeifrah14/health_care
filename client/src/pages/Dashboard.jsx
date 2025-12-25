import { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE = '/api'

function Dashboard() {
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
    <div className="dashboard">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Blockchain Dashboard</h2>
        <button onClick={fetchBlockchainInfo} className="btn btn-primary">Refresh</button>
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

export default Dashboard
