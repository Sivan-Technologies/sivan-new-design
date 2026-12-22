import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Terms from './legal/Terms';
import Privacy from './legal/Privacy';
import AmlKyc from './legal/AmlKyc';
import RiskDisclosure from './legal/RiskDisclosure';
import SupportedJurisdictions from './legal/SupportedJurisdictions';
import WrongNetwork from './legal/WrongNetwork';
import Complaints from './legal/Complaints';
import DataRetention from './legal/DataRetention';
import Cookies from './legal/Cookies';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/aml-kyc" element={<AmlKyc />} />
        <Route path="/risk-disclosure" element={<RiskDisclosure />} />
        <Route path="/supported-jurisdictions" element={<SupportedJurisdictions />} />
        <Route path="/wrong-network" element={<WrongNetwork />} />
        <Route path="/complaints" element={<Complaints />} />
        <Route path="/data-retention" element={<DataRetention />} />
        <Route path="/cookies" element={<Cookies />} />
      </Routes>
    </BrowserRouter>
  );
}
