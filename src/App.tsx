import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ExternalAppRedirect({ targetPath = '' }: { targetPath?: string }) {
  const { search } = useLocation();
  useEffect(() => {
    window.location.replace(`https://app.sivantech.online${targetPath}${search}`);
  }, [targetPath, search]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Root legal pages */}
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/aml-kyc" element={<AmlKyc />} />
        <Route path="/risk-disclosure" element={<RiskDisclosure />} />
        <Route path="/supported-jurisdictions" element={<SupportedJurisdictions />} />
        <Route path="/wrong-network" element={<WrongNetwork />} />
        <Route path="/complaints" element={<Complaints />} />
        <Route path="/data-retention" element={<DataRetention />} />
        <Route path="/cookies" element={<Cookies />} />

        {/* /legal/* aliases for full backwards compatibility */}
        <Route path="/legal/terms" element={<Terms />} />
        <Route path="/legal/privacy" element={<Privacy />} />
        <Route path="/legal/aml-kyc" element={<AmlKyc />} />
        <Route path="/legal/risk-disclosure" element={<RiskDisclosure />} />
        <Route path="/legal/supported-jurisdictions" element={<SupportedJurisdictions />} />
        <Route path="/legal/wrong-network" element={<WrongNetwork />} />
        <Route path="/legal/complaints" element={<Complaints />} />
        <Route path="/legal/data-retention" element={<DataRetention />} />
        <Route path="/legal/cookies" element={<Cookies />} />

        {/* Legacy workspace / checkout redirects to live Web App */}
        <Route path="/pay" element={<ExternalAppRedirect />} />
        <Route path="/app" element={<ExternalAppRedirect />} />
        <Route path="/app/*" element={<ExternalAppRedirect />} />

        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
