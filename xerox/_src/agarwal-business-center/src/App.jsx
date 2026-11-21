import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DemoStoreProvider } from './store/demoStore.jsx';
import LandingPage from './pages/LandingPage.jsx';
import PrintPage from './pages/customer/PrintPage.jsx';
import OrderTrackingPage from './pages/customer/OrderTrackingPage.jsx';
import ServicePage from './pages/service/ServicePage.jsx';

export default function App() {
  return (
    <BrowserRouter basename="/xerox/demo/agarwal-business-center">
      <DemoStoreProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/customer" element={<PrintPage />} />
          <Route path="/customer/order" element={<OrderTrackingPage />} />
          <Route path="/service" element={<ServicePage />} />
          <Route path="/service/:tab" element={<ServicePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </DemoStoreProvider>
    </BrowserRouter>
  );
}
