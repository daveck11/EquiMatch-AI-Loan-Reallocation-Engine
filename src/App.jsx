import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Shell from './components/layout/Shell';
import Dashboard from './pages/Dashboard';
import MarketTerminal from './pages/MarketTerminal';
import PortfolioDiagnostics from './pages/PortfolioDiagnostics';
import ReallocationSandbox from './pages/ReallocationSandbox';
import InclusionDashboard from './pages/InclusionDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/market" element={<MarketTerminal />} />
          <Route path="/portfolio" element={<PortfolioDiagnostics />} />
          <Route path="/reallocate" element={<ReallocationSandbox />} />
          <Route path="/inclusion" element={<InclusionDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
