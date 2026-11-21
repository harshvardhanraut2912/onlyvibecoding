import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DemoStoreProvider } from './store/demoStore.jsx';
import LandingPage from './pages/LandingPage.jsx';
import PrintPage from './pages/customer/PrintPage.jsx';
import OrderTrackingPage from './pages/customer/OrderTrackingPage.jsx';
import ThankYouPage from './pages/customer/ThankYouPage.jsx';
import ServicePage from './pages/service/ServicePage.jsx';

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif', maxWidth: 560, margin: '60px auto' }}>
        <h2 style={{ margin: 0 }}>Something went wrong</h2>
        <p style={{ color: '#555' }}>Try clearing saved demo data and reloading.</p>
        <button
          onClick={() => {
            try { Object.keys(localStorage).forEach((k) => k.startsWith('agarwal-demo') && localStorage.removeItem(k)); } catch {}
            location.reload();
          }}
          style={{ padding: '10px 16px', borderRadius: 6, border: 0, background: '#007AFF', color: '#fff', fontWeight: 600 }}
        >
          Reset &amp; reload
        </button>
        <pre style={{ marginTop: 16, fontSize: 12, whiteSpace: 'pre-wrap', color: '#b00' }}>{String(this.state.error?.stack || this.state.error)}</pre>
      </div>
    );
  }
}

export default function App() {
  return (
    <ErrorBoundary>
    <BrowserRouter basename="/xerox/demo/agarwal-business-center">
      <DemoStoreProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/customer" element={<PrintPage />} />
          <Route path="/customer/thanks" element={<ThankYouPage />} />
          <Route path="/customer/order" element={<OrderTrackingPage />} />
          <Route path="/service" element={<ServicePage />} />
          <Route path="/service/:tab" element={<ServicePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </DemoStoreProvider>
    </BrowserRouter>
    </ErrorBoundary>
  );
}
