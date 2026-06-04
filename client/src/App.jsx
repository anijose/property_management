import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import PurchaseCostPage from './pages/PurchaseCostPage';
import NetIncomePage from './pages/NetIncomePage';
import NetCostPage from './pages/NetCostPage';
import MarketValuePage from './pages/MarketValuePage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/:propertyId/purchase-cost" element={<PurchaseCostPage />} />
          <Route path="/:propertyId/net-income"    element={<NetIncomePage />} />
          <Route path="/:propertyId/net-cost"      element={<NetCostPage />} />
          <Route path="/:propertyId/market-value"  element={<MarketValuePage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
