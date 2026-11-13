import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { TenantProvider, useTenant } from './context/TenantContext.js';
import { CartProvider } from './context/CartContext.js';
import { StaffAuthProvider } from './context/StaffAuthContext.js';
import { useStaffAuth } from './context/StaffAuthContext.js';
import { ThemeProvider } from './context/ThemeContext.js';
import { SuspendedNotice } from './components/SuspendedNotice.js';
import { WaterBottleFab } from './components/WaterBottleFab.js';
import { DemoGatekeeper } from './components/DemoGatekeeper.js';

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
import { CombinedServiceFloor } from './pages/service/CombinedServiceFloor.js';

// Portal Hub / Landing Page
const PlatformLanding: React.FC = () => {
  const { restaurant } = useTenant();
  const hostname = window.location.hostname.toLowerCase();
  const urlParams = new URLSearchParams(window.location.search);
  const paramResto = urlParams.get('resto');
  const isSubdomain = !!getActiveSubdomainSlug();

  if (!isSubdomain) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-6 selection:bg-rose-500 selection:text-white">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center font-black text-2xl mx-auto shadow-2xl">
            🚧
          </div>

          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Website Under Construction
            </h1>
            <p className="text-sm text-slate-400 mt-2">
              This website is currently under construction and has not been released yet.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 leading-relaxed">
            Platform operations are currently undergoing private infrastructure deployment. Please check back soon.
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
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 text-xs font-semibold inline-block">
            ✓ Connected to Restaurant Node: <span className="font-mono text-white">{restaurant?.name}</span> ({restaurant?.slug})
          </div>

          {restaurant?.slug === 'demo' ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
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

              {/* Service Operations (Combined) */}
              <Link
                to={`/s/service/dashboard${paramResto ? `?resto=${paramResto}` : ''}`}
                className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-rose-500/50 transition-all hover:shadow-xl group"
              >
                <div className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-1">Service Operations</div>
                <div className="text-sm font-bold text-white group-hover:text-rose-400 transition-colors">
                  Floor &amp; Kitchen (Combined)
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Side-by-side Waiter Floor POS &amp; Kitchen KDS
                </p>
              </Link>
            </div>
          ) : (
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
          )}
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

// Demo Tenant Redirection Guard: In demo restaurant, kitchen & waiter are combined on /s/service/dashboard
const DemoRedirectToService: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { restaurant } = useTenant();
  const location = useLocation();
  if (restaurant?.slug === 'demo') {
    return <Navigate to={`/s/service/dashboard${location.search}`} replace />;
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
    return <Navigate to="/s/service/dashboard" replace />;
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
                <DemoGatekeeper>
                  <WaterBottleFab />
                  <Routes>
                    {/* Platform Landing & Portal Switcher */}
                    <Route path="/" element={<PlatformLanding />} />

                    {/* DevAdmin Portal (Dedicated Superadmin Route requested by user) */}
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

                    {/* Unified Service Floor (Waiter Floor + Kitchen KDS Combined on single screen) */}
                    <Route path="/s/service/dashboard" element={
                      <ProtectedStaffRoute allowedRoles={['waiter', 'kitchen', 'manager']}>
                        <CombinedServiceFloor />
                      </ProtectedStaffRoute>
                    } />
                    <Route path="/s/service" element={
                      <ProtectedStaffRoute allowedRoles={['waiter', 'kitchen', 'manager']}>
                        <CombinedServiceFloor />
                      </ProtectedStaffRoute>
                    } />

                    {/* Staff Views (Redirects to unified service view if on demo restaurant) */}
                    <Route path="/s/kitchen/dashboard" element={
                      <ProtectedStaffRoute allowedRoles={['kitchen', 'manager']}>
                        <DemoRedirectToService>
                          <KitchenKDS />
                        </DemoRedirectToService>
                      </ProtectedStaffRoute>
                    } />
                    <Route path="/s/waiter/dashboard" element={
                      <ProtectedStaffRoute allowedRoles={['waiter', 'manager']}>
                        <DemoRedirectToService>
                          <WaiterFloor />
                        </DemoRedirectToService>
                      </ProtectedStaffRoute>
                    } />
                    <Route path="/s/waiter/tables" element={
                      <ProtectedStaffRoute allowedRoles={['waiter', 'manager']}>
                        <DemoRedirectToService>
                          <WaiterFloor />
                        </DemoRedirectToService>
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
                </DemoGatekeeper>
              </TenantRouteWrapper>
            </ThemeProvider>
          </BrowserRouter>
        </CartProvider>
      </StaffAuthProvider>
    </TenantProvider>
  );
};
export default App;
