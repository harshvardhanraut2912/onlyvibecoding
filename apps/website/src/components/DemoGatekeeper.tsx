import React, { useState, useEffect, useCallback } from 'react';
import { useTenant } from '../context/TenantContext.js';
import { demoApi, ApiError } from '../services/api.js';
import { KeyRound, ShieldAlert, Clock, ArrowRight, RefreshCw, Sparkles, ExternalLink } from 'lucide-react';

interface DemoSession {
  code: string;
  label?: string;
  expiresAt: string;
}

export const DemoGatekeeper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { restaurant, isLoading: isTenantLoading } = useTenant();
  const [demoSession, setDemoSession] = useState<DemoSession | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [inputCode, setInputCode] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [isExpired, setIsExpired] = useState(false);

  const isDemoTenant = restaurant?.slug === 'demo';
  const isDevAdmin = window.location.pathname.startsWith('/d/devadmin');
  const isStaffLogin = window.location.pathname.startsWith('/s/login');

  // Load existing demo session from storage
  const loadStoredSession = useCallback(() => {
    const code = sessionStorage.getItem('demo_coupon_code') || localStorage.getItem('demo_coupon_code');
    const expiresAt = sessionStorage.getItem('demo_coupon_expires_at') || localStorage.getItem('demo_coupon_expires_at');
    const label = sessionStorage.getItem('demo_coupon_label') || localStorage.getItem('demo_coupon_label') || undefined;

    if (code && expiresAt) {
      const expDate = new Date(expiresAt).getTime();
      const diffSecs = Math.floor((expDate - Date.now()) / 1000);
      if (diffSecs > 0) {
        setDemoSession({ code, expiresAt, label });
        setRemainingSeconds(diffSecs);
        setIsExpired(false);
        return true;
      } else {
        // Expired
        setIsExpired(true);
        sessionStorage.removeItem('demo_coupon_code');
        sessionStorage.removeItem('demo_coupon_expires_at');
        localStorage.removeItem('demo_coupon_code');
        localStorage.removeItem('demo_coupon_expires_at');
        return false;
      }
    }
    return false;
  }, []);

  // Verify a coupon code with backend
  const verifyCode = async (codeToVerify: string) => {
    if (!codeToVerify.trim()) {
      setErrorMessage('Please enter an access pass code.');
      return;
    }

    setIsVerifying(true);
    setErrorMessage(null);

    try {
      const res = await demoApi.verifyCode(codeToVerify.trim(), 'demo');
      const sessionData: DemoSession = {
        code: res.code,
        label: res.label,
        expiresAt: res.expiresAt
      };

      sessionStorage.setItem('demo_coupon_code', res.code);
      sessionStorage.setItem('demo_coupon_expires_at', res.expiresAt);
      if (res.label) sessionStorage.setItem('demo_coupon_label', res.label);

      localStorage.setItem('demo_coupon_code', res.code);
      localStorage.setItem('demo_coupon_expires_at', res.expiresAt);

      setDemoSession(sessionData);
      setRemainingSeconds(res.remainingSeconds);
      setIsExpired(false);
      setInputCode('');
    } catch (err: any) {
      if (err instanceof ApiError && err.code === 'EXPIRED_CODE') {
        setErrorMessage('This demo coupon code has expired. Please obtain a new code.');
      } else if (err instanceof ApiError && err.code === 'REVOKED_CODE') {
        setErrorMessage('This demo pass has been revoked by the administrator.');
      } else {
        setErrorMessage(err.message || 'Invalid coupon code. Please verify and try again.');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  // Check URL query param for ?code=XYZ auto-apply
  useEffect(() => {
    if (!isDemoTenant || isDevAdmin) return;

    const urlParams = new URLSearchParams(window.location.search);
    const queryCode = urlParams.get('code');

    if (queryCode) {
      setInputCode(queryCode);
      verifyCode(queryCode);
    } else {
      loadStoredSession();
    }
  }, [isDemoTenant, isDevAdmin]);

  // Live Countdown Timer
  useEffect(() => {
    if (!demoSession) return;

    const timer = setInterval(() => {
      const expDate = new Date(demoSession.expiresAt).getTime();
      const diffSecs = Math.floor((expDate - Date.now()) / 1000);

      if (diffSecs <= 0) {
        setRemainingSeconds(0);
        setIsExpired(true);
        setDemoSession(null);
        sessionStorage.removeItem('demo_coupon_code');
        sessionStorage.removeItem('demo_coupon_expires_at');
        sessionStorage.removeItem('staff_token');
        localStorage.removeItem('demo_coupon_code');
        localStorage.removeItem('demo_coupon_expires_at');
        localStorage.removeItem('staff_token');
        clearInterval(timer);
      } else {
        setRemainingSeconds(diffSecs);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [demoSession]);

  const handleClearSession = () => {
    sessionStorage.removeItem('demo_coupon_code');
    sessionStorage.removeItem('demo_coupon_expires_at');
    sessionStorage.removeItem('staff_token');
    localStorage.removeItem('demo_coupon_code');
    localStorage.removeItem('demo_coupon_expires_at');
    localStorage.removeItem('staff_token');
    setDemoSession(null);
    setRemainingSeconds(null);
    setIsExpired(false);
  };

  // Format remaining seconds to MM:SS or HH:MM:SS
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}h ${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Never gate homepage (root /), devadmin, non-demo tenants, or staff login
  if (window.location.pathname === '/' || !isDemoTenant || isDevAdmin || isStaffLogin) {
    return <>{children}</>;
  }

  // Tenant still loading
  if (isTenantLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // User does NOT have active demo session: Show Demo Gatekeeper Screen
  if (!demoSession) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 selection:bg-rose-500 selection:text-white relative overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-md w-full bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-7 shadow-2xl relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center font-bold text-2xl mx-auto mb-5 shadow-lg shadow-rose-500/10">
            <KeyRound className="w-7 h-7" />
          </div>

          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Demo Restaurant • Sandbox Node
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              {isExpired ? 'Demo Pass Expired' : 'Enter Demo Access Pass'}
            </h1>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              {isExpired
                ? 'Your timed demonstration session has concluded. Please enter a new valid access pass code to continue testing.'
                : 'This interactive sandbox has full ordering, kitchen KDS, and waiter controls enabled. Please enter your coupon code to unlock access.'}
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              verifyCode(inputCode);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Coupon / Access Pass Code
              </label>
              <input
                type="text"
                autoFocus
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                placeholder="e.g. DEMO-RESTO-2026"
                className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 rounded-xl px-4 py-3 text-sm font-mono text-white placeholder-slate-600 focus:outline-none transition-colors text-center uppercase tracking-wider"
              />
            </div>

            <button
              type="submit"
              disabled={isVerifying || !inputCode.trim()}
              className="w-full bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-900/30"
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Verifying Pass...
                </>
              ) : (
                <>
                  Unlock Demo Restaurant
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // User HAS valid demo session: Render children + Floating Persistent Countdown Pill
  return (
    <>
      {/* Floating Demo Status Pill at Top */}
      <div className="fixed top-2 left-1/2 -translate-x-1/2 z-50 pointer-events-auto">
        <div className="bg-slate-900/95 text-slate-200 border border-rose-500/40 rounded-full px-4 py-1.5 shadow-2xl backdrop-blur-md flex items-center gap-3 text-xs font-medium">
          <span className="flex items-center gap-1.5 text-rose-400 font-bold font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {demoSession.code}
          </span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1 text-slate-300 font-mono">
            <Clock className="w-3.5 h-3.5 text-rose-400" />
            {remainingSeconds !== null ? formatTime(remainingSeconds) : 'Active'}
          </span>
          <button
            onClick={handleClearSession}
            title="Exit Demo / Change Code"
            className="text-[10px] text-slate-400 hover:text-rose-400 transition-colors ml-1 uppercase font-semibold"
          >
            ✕ Exit
          </button>
        </div>
      </div>

      {children}
    </>
  );
};
