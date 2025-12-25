import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './App.css'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import ConsentManagement from './pages/ConsentManagement'
import DataIntegrity from './pages/DataIntegrity'
import ZKProofs from './pages/ZKProofs'
import AuditTrail from './pages/AuditTrail'
import Consensus from './pages/Consensus'

function App() {
  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/consent" element={<ConsentManagement />} />
          <Route path="/integrity" element={<DataIntegrity />} />
          <Route path="/zk-proofs" element={<ZKProofs />} />
          <Route path="/audit" element={<AuditTrail />} />
          <Route path="/consensus" element={<Consensus />} />
        </Routes>
      </MainLayout>
    </Router>
  )
}

export default App
