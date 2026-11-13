import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { TenantProvider, useTenant } from './context/TenantContext.js';
import { CartProvider } from './context/CartContext.js';
import { StaffAuthProvider } from './context/StaffAuthContext.js';
import { useStaffAuth } from './context/StaffAuthContext.js';
import { ThemeProvider } from './context/ThemeContext.js';
import { SuspendedNotice } from './components/SuspendedNotice.js';
import { WaterBottleFab } from './components/WaterBottleFab.js';

// DevAdmin
import { DevAdminPortal } from './pages/devadmin/DevAdminPortal.js';

// Customer Pages
import { TableEntry } from './pages/customer/TableEntry.js';
import { CustomerMenu } from './pages/customer/Menu.js';
import { CustomerCart } from './pages/customer/Cart.js';
import { CustomerCheckout } from './pages/customer/Checkout.js';
import { CustomerOrderTracking } from './pages/customer/OrderTracking.js';
import { CustomerRunningBill } from './pages/customer/RunningBill.js';
import { CustomerReceipt } from './pages/customer/Receipt.js';

// Staff Pages
import { StaffLogin } from './pages/staff/Login.js';
import { KitchenKDS } from './pages/kitchen/KitchenKDS.js';
import { WaiterFloor } from './pages/waiter/WaiterFloor.js';
import { ManagerDashboard } from './pages/manager/ManagerDashboard.js';
import { getActiveSubdomainSlug } from './services/api.js';

// Interactive Restaurant Workflow Demo
import { DemoRestaurantPage } from './pages/demo/DemoRestaurantPage.js';

// Portal Hub / Landing Page
const PlatformLanding: React.FC = () => {
  const { restaurant } = useTenant();
  const hostname = window.location.hostname.toLowerCase();
  const urlParams = new URLSearchParams(window.location.search);
  const paramResto = urlParams.get('resto');
  const isSubdomain = !!getActiveSubdomainSlug();

  // If on demo subdomain or requested demo, route straight to interactive workflow demo
  if (restaurant?.slug === 'demo' || hostname.includes('demo') || paramResto === 'demo') {
    return <Navigate to="/demo/restaurant" replace />;
  }

  if (!isSubdomain) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-6 selection:bg-rose-500 selection:text-white">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center font-black text-2xl mx-auto shadow-2xl">
            🍽️
          </div>

          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Smart Restaurant System
            </h1>
            <p className="text-sm text-slate-400 mt-2">
              Next-Generation QR Ordering, Real-Time Kitchen KDS &amp; Waiter Floor Map
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 text-left">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400">Featured Demo</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">
                Live Simulation
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Explore the full interactive restaurant experience: scan Table 1 QR on customer phone, print tickets to Kitchen KDS, and dispatch deliveries on Waiter Floor.
            </p>
            <Link
              to="/demo/restaurant"
              className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 transition-all block text-center"
            >
              Launch Interactive Restaurant Demo →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-6 selection:bg-rose-500 selection:text-white">
      <div className="max-w-4xl w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center font-black text-2xl mx-auto shadow-2xl">
          🍽️
        </div>

        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {restaurant?.name || 'Restaurant'} Portal
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Node: {paramResto ? `?resto=${paramResto}` : hostname} • Dedicated Restaurant Environment
          </p>
        </div>

        <div className="space-y-4">
          {/* Featured Live Demo Banner */}
          <div className="p-4 bg-gradient-to-r from-rose-600/20 via-slate-900 to-amber-500/20 border border-rose-500/30 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-left shadow-lg">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400">Interactive Demo Experience</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">
                  Zero DB Writes
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Explore the complete interactive restaurant workflow: Customer Table 1 QR ➔ Kitchen KDS ➔ Waiter Floor.
              </p>
            </div>
            <Link
              to="/demo/restaurant"
              className="py-2.5 px-5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-rose-600/30 transition-all shrink-0"
            >
              Launch Interactive Demo →
            </Link>
          </div>

          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 text-xs font-semibold inline-block">
            ✓ Connected to Restaurant Node: <span className="font-mono text-white">{restaurant?.name || 'Live Cluster'}</span> {restaurant?.slug ? `(${restaurant.slug})` : ''}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            {/* Customer Table 1 */}
            <Link
              to={`/u/customer/table?t=1${paramResto ? `&resto=${paramResto}` : ''}`}
              className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-rose-500/50 transition-all hover:shadow-xl group"
            >
              <div className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-1">Customer QR</div>
              <div className="text-sm font-bold text-white group-hover:text-rose-400 transition-colors">
                Table 1 Ordering
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Table QR &amp; interactive menu
              </p>
            </Link>

            {/* Manager */}
            <Link
              to={`/s/manager/dashboard${paramResto ? `?resto=${paramResto}` : ''}`}
              className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all hover:shadow-xl group"
            >
              <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Manager</div>
              <div className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                Manager Console
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Menu, sales, staff &amp; QR
              </p>
            </Link>

            {/* Waiter */}
            <Link
              to={`/s/waiter/dashboard${paramResto ? `?resto=${paramResto}` : ''}`}
              className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-sky-500/50 transition-all hover:shadow-xl group"
            >
              <div className="text-xs font-bold text-sky-400 uppercase tracking-wider mb-1">Floor Staff</div>
              <div className="text-sm font-bold text-white group-hover:text-sky-400 transition-colors">
                Waiter Floor Map
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Active tables, bills &amp; POS
              </p>
            </Link>

            {/* Kitchen */}
            <Link
              to={`/s/kitchen/dashboard${paramResto ? `?resto=${paramResto}` : ''}`}
              className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition-all hover:shadow-xl group"
            >
              <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">Kitchen</div>
              <div className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
                Kitchen KDS
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Live tickets &amp; timers
              </p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

// Route Guard Wrapper for Restaurant Suspension
const TenantRouteWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isSuspended } = useTenant();

  if (isSuspended && !window.location.pathname.startsWith('/d/devadmin')) {
    return <SuspendedNotice />;
  }

  return <>{children}</>;
};

// Auth Guard for Staff Routes
const ProtectedStaffRoute: React.FC<{
  children: React.ReactNode;
  allowedRoles?: Array<'manager' | 'waiter' | 'kitchen'>;
}> = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useStaffAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/s/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    if (user.role === 'manager') return <Navigate to="/s/manager/dashboard" replace />;
    return <Navigate to="/s/waiter/dashboard" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <TenantProvider>
      <StaffAuthProvider>
        <CartProvider>
          <BrowserRouter>
            <ThemeProvider>
              <TenantRouteWrapper>
                <WaterBottleFab />
                <Routes>
                  {/* Canonical Interactive Restaurant Demo Route */}
                  <Route path="/demo/restaurant" element={<DemoRestaurantPage />} />
                  <Route path="/demo" element={<Navigate to="/demo/restaurant" replace />} />
                  <Route path="/s/service/dashboard" element={<Navigate to="/demo/restaurant" replace />} />
                  <Route path="/s/service" element={<Navigate to="/demo/restaurant" replace />} />

                  {/* Platform Landing & Portal Switcher */}
                  <Route path="/" element={<PlatformLanding />} />

                  {/* DevAdmin Portal */}
                  <Route path="/d/devadmin" element={<DevAdminPortal />} />

                  {/* Customer QR Dining Routes */}
                  <Route path="/u/customer/table" element={<TableEntry />} />
                  <Route path="/u/customer/menu" element={<CustomerMenu />} />
                  <Route path="/u/customer/cart" element={<CustomerCart />} />
                  <Route path="/u/customer/checkout" element={<CustomerCheckout />} />
                  <Route path="/u/customer/order/:orderId" element={<CustomerOrderTracking />} />
                  <Route path="/u/customer/bill" element={<CustomerRunningBill />} />
                  <Route path="/u/customer/receipt/:receiptToken" element={<CustomerReceipt />} />

                  {/* Staff Login */}
                  <Route path="/s/login" element={<StaffLogin />} />

                  {/* Staff Views */}
                  <Route path="/s/kitchen/dashboard" element={
                    <ProtectedStaffRoute allowedRoles={['kitchen', 'manager']}>
                      <KitchenKDS />
                    </ProtectedStaffRoute>
                  } />
                  <Route path="/s/waiter/dashboard" element={
                    <ProtectedStaffRoute allowedRoles={['waiter', 'manager']}>
                      <WaiterFloor />
                    </ProtectedStaffRoute>
                  } />
                  <Route path="/s/waiter/tables" element={
                    <ProtectedStaffRoute allowedRoles={['waiter', 'manager']}>
                      <WaiterFloor />
                    </ProtectedStaffRoute>
                  } />
                  <Route path="/s/manager/*" element={
                    <ProtectedStaffRoute allowedRoles={['manager']}>
                      <ManagerDashboard />
                    </ProtectedStaffRoute>
                  } />

                  {/* Catch All */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </TenantRouteWrapper>
            </ThemeProvider>
          </BrowserRouter>
        </CartProvider>
      </StaffAuthProvider>
    </TenantProvider>
  );
};
export default App;
