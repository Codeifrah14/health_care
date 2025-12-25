import { Link } from 'react-router-dom'

function MainLayout({ children }) {
  return (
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
          {children}
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>AI Health Chains - Senior Blockchain Engineer Assessment</p>
        </div>
      </footer>
    </div>
  )
}

export default MainLayout
