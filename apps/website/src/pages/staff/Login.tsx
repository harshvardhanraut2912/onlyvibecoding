import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Users, AlertCircle, RefreshCw, KeyRound, Sparkles } from 'lucide-react';
import { useStaffAuth } from '../../context/StaffAuthContext.js';
import { useTenant } from '../../context/TenantContext.js';
import { ThemeToggle } from '../../components/ThemeToggle.js';

export const StaffLogin: React.FC = () => {
  const navigate = useNavigate();
  const { restaurant } = useTenant();
  const { login, demoLogin } = useStaffAuth();

  const isDemoTenant = restaurant?.slug === 'demo';

  // State
  const [couponCode, setCouponCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeRoleLogging, setActiveRoleLogging] = useState<string | null>(null);

  // Initialize coupon code from storage or URL if available
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const queryCode = urlParams.get('code');
    const storedCode = sessionStorage.getItem('demo_coupon_code') || localStorage.getItem('demo_coupon_code');

    if (queryCode) {
      setCouponCode(queryCode.toUpperCase());
    } else if (storedCode) {
      setCouponCode(storedCode.toUpperCase());
    }
  }, []);

  // Standard Password Login (Only for non-demo restaurants)
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'manager') {
        navigate('/s/manager/dashboard');
      } else if (user.role === 'kitchen') {
        navigate('/s/kitchen/dashboard');
      } else {
        navigate('/s/waiter/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  // 1-Click Demo Pass Login (Strictly for Demo Restaurant)
  const handleDemoRoleLogin = async (role: 'manager' | 'service') => {
    if (!couponCode.trim()) {
      setError('Please enter your valid demo coupon code.');
      return;
    }

    setError(null);
    setIsLoading(true);
    setActiveRoleLogging(role);

    try {
      const user = await demoLogin(couponCode.trim(), role);
      if (role === 'manager') {
        navigate('/s/manager/dashboard');
      } else {
        navigate('/s/service/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to authenticate with demo coupon code.');
    } finally {
      setIsLoading(false);
      setActiveRoleLogging(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col justify-center items-center p-4 relative selection:bg-rose-500 selection:text-white">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        <div
          className="absolute top-0 left-0 right-0 h-1.5"
          style={{ backgroundColor: restaurant?.primary_color || '#e11d48' }}
        ></div>

        <div className="text-center mb-6">
          {restaurant?.logo_url ? (
            <img src={restaurant.logo_url} alt="" className="w-16 h-16 rounded-2xl object-cover mx-auto mb-3 border border-slate-800" />
          ) : (
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-white text-xl mx-auto mb-3 shadow-lg"
              style={{ backgroundColor: restaurant?.primary_color || '#e11d48' }}
            >
              {isDemoTenant ? '🎟️' : restaurant?.name?.charAt(0) || 'R'}
            </div>
          )}
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">{restaurant?.name || 'Restaurant'}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isDemoTenant ? 'Demo Restaurant • 1-Click Pass Login' : 'Staff Operations Portal (Manager / Waiter / Kitchen)'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* ======================================================== */}
        {/* DEMO RESTAURANT: EXCLUSIVELY 1-CLICK COUPON PASS LOGIN   */}
        {/* (No standard password login allowed on demo tenant)     */}
        {/* ======================================================== */}
        {isDemoTenant ? (
          <div className="space-y-5">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Demo Coupon Code
              </label>
              <div className="relative">
                <KeyRound className="w-5 h-5 text-rose-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. DEMO-RESTO-2026"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 rounded-xl pl-11 pr-4 py-3 text-sm font-mono text-white placeholder-slate-600 focus:outline-none uppercase tracking-wider transition-colors"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5">
                Enter your valid demo coupon code to unlock instant role access without passwords.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Choose Access Destination:
              </span>

              {/* Option 1: Go to Manager Page */}
              <button
                type="button"
                disabled={isLoading || !couponCode.trim()}
                onClick={() => handleDemoRoleLogin('manager')}
                className="w-full p-4 rounded-2xl bg-slate-950 hover:bg-indigo-950/40 border border-slate-800 hover:border-indigo-500 text-left transition-all group flex items-center justify-between disabled:opacity-50"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-lg">
                    👔
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                      Go to Manager Page
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Menu editor, live sales, analytics, staff & tables
                    </div>
                  </div>
                </div>
                {isLoading && activeRoleLogging === 'manager' ? (
                  <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />
                ) : (
                  <span className="text-xs font-semibold text-slate-500 group-hover:text-indigo-400">Launch ↗</span>
                )}
              </button>

              {/* Option 2: Go to Service Pages */}
              <button
                type="button"
                disabled={isLoading || !couponCode.trim()}
                onClick={() => handleDemoRoleLogin('service')}
                className="w-full p-4 rounded-2xl bg-slate-950 hover:bg-rose-950/40 border border-slate-800 hover:border-rose-500 text-left transition-all group flex items-center justify-between disabled:opacity-50"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-lg">
                    🛎️
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white group-hover:text-rose-400 transition-colors">
                      Go to Service Pages
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Combined Waiter Floor POS &amp; Kitchen KDS (Side-by-side)
                    </div>
                  </div>
                </div>
                {isLoading && activeRoleLogging === 'service' ? (
                  <RefreshCw className="w-4 h-4 text-rose-400 animate-spin" />
                ) : (
                  <span className="text-xs font-semibold text-slate-500 group-hover:text-rose-400">Launch ↗</span>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* ======================================================== */
          /* STANDARD EMAIL & PASSWORD LOGIN (For normal restaurants) */
          /* ======================================================== */
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Staff Email
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="manager@royalspice.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-6 bg-rose-600 hover:bg-rose-500 text-white font-semibold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-rose-900/30 flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ backgroundColor: restaurant?.primary_color || undefined }}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Users className="w-4 h-4" />
                  Sign In to Staff Portal
                </>
              )}
            </button>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800/80 text-center text-[11px] text-slate-500">
              Staff Credentials ({restaurant?.name || 'Current Restaurant'}):
              <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => {
                    const domain = restaurant?.slug === 'urbancrust' ? 'urbancrust.com' : 'royalspice.com';
                    setEmail(`manager@${domain}`);
                    setPassword('Manager@123');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  Fill Manager
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const domain = restaurant?.slug === 'urbancrust' ? 'urbancrust.com' : 'royalspice.com';
                    setEmail(`waiter@${domain}`);
                    setPassword('Waiter@123');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  Fill Waiter
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const domain = restaurant?.slug === 'urbancrust' ? 'urbancrust.com' : 'royalspice.com';
                    setEmail(`kitchen@${domain}`);
                    setPassword(restaurant?.slug === 'urbancrust' ? 'Waiter@123' : 'Kitchen@123');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  Fill Kitchen
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
