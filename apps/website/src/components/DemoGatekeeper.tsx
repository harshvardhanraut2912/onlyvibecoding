import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTenant } from '../context/TenantContext.js';
import { demoApi } from '../services/api.js';

const CODE_KEY = 'demo_coupon_code';
const EXP_KEY = 'demo_coupon_expires_at';

// Routes that never need a demo coupon (platform owner console, interactive demo)
const BYPASS_PREFIXES = ['/d/devadmin', '/demo'];

function readStoredCode(): string {
  return sessionStorage.getItem(CODE_KEY) || localStorage.getItem(CODE_KEY) || '';
}

function storePass(code: string, expiresAt: string) {
  sessionStorage.setItem(CODE_KEY, code);
  sessionStorage.setItem(EXP_KEY, expiresAt);
  localStorage.setItem(CODE_KEY, code);
  localStorage.setItem(EXP_KEY, expiresAt);
}

function clearPass() {
  [sessionStorage, localStorage].forEach((s) => {
    s.removeItem(CODE_KEY);
    s.removeItem(EXP_KEY);
  });
}

function formatRemaining(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

type Phase = 'checking' | 'locked' | 'granted';

/**
 * Wraps the whole app. On any non-demo restaurant it renders children untouched.
 * On the demo restaurant (slug === 'demo') it requires a valid, unexpired,
 * non-revoked demo coupon code (checked against POST /demo/verify) before
 * letting the visitor in, and shows a countdown while the pass is active.
 */
export const DemoGatekeeper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { restaurant, isLoading } = useTenant();
  const location = useLocation();

  const isDemo = restaurant?.slug === 'demo';
  const bypass = BYPASS_PREFIXES.some((p) => location.pathname.startsWith(p));

  const [phase, setPhase] = useState<Phase>('checking');
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [label, setLabel] = useState('');

  const verify = useCallback(async (code: string, silent: boolean) => {
    setBusy(true);
    if (!silent) setError('');
    try {
      const res: any = await demoApi.verifyCode(code, 'demo');
      if (res?.valid) {
        storePass(res.code, res.expiresAt);
        setExpiresAt(new Date(res.expiresAt).getTime());
        setLabel(res.label || 'Demo Access Pass');
        setPhase('granted');
        return;
      }
      throw new Error(res?.message || 'Invalid demo coupon code.');
    } catch (err: any) {
      clearPass();
      setExpiresAt(null);
      setPhase('locked');
      if (!silent) setError(err?.message || 'Could not verify the coupon code.');
      else if (err?.message) setError(err.message);
    } finally {
      setBusy(false);
    }
  }, []);

  // Verify any stored code once the tenant is known
  useEffect(() => {
    if (isLoading || !isDemo) return;
    const stored = readStoredCode();
    if (stored) void verify(stored, true);
    else setPhase('locked');
  }, [isLoading, isDemo, verify]);

  // Countdown; lock when the pass runs out
  useEffect(() => {
    if (phase !== 'granted' || !expiresAt) return;
    const tick = () => {
      const left = Math.floor((expiresAt - Date.now()) / 1000);
      setRemaining(left);
      if (left <= 0) {
        clearPass();
        setExpiresAt(null);
        setError('Your demo pass has expired. Enter a new coupon code to continue.');
        setPhase('locked');
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [phase, expiresAt]);

  // Not the demo restaurant, or a bypassed route: nothing to gate
  if (isLoading || !isDemo || bypass) return <>{children}</>;

  if (phase === 'checking') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Checking your demo pass...</p>
        </div>
      </div>
    );
  }

  if (phase === 'locked') {
    const submit = (e: React.FormEvent) => {
      e.preventDefault();
      const code = input.trim();
      if (!code) {
        setError('Please enter your demo coupon code.');
        return;
      }
      void verify(code, false);
    };

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 selection:bg-rose-500 selection:text-white">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5 text-center">
          <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-3xl mx-auto shadow-2xl">
            🎟️
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Demo Restaurant</h1>
            <p className="text-sm text-slate-400 mt-2">
              Enter your demo coupon code to explore the full ordering experience.
            </p>
          </div>

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. DEMO-RESTO-2026"
            autoFocus
            autoCapitalize="characters"
            spellCheck={false}
            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 focus:border-rose-500 outline-none text-center font-mono text-sm uppercase tracking-wider text-white placeholder:text-slate-600"
          />

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-60 text-white font-bold text-sm transition-colors"
          >
            {busy ? 'Verifying...' : 'Unlock Demo'}
          </button>

          <p className="text-[11px] text-slate-500">
            No code? Ask the platform owner to generate a demo pass for you.
          </p>
        </form>
      </div>
    );
  }

  // granted
  return (
    <>
      <div
        className="fixed top-2 left-1/2 -translate-x-1/2 z-[60] px-3 py-1 rounded-full bg-slate-900/90 border border-slate-700 backdrop-blur text-[11px] font-mono text-slate-300 shadow-lg pointer-events-none"
        title={label}
      >
        🎟️ Demo pass · <span className={remaining < 300 ? 'text-rose-400' : 'text-emerald-400'}>{formatRemaining(remaining)}</span> left
      </div>
      {children}
    </>
  );
};

export default DemoGatekeeper;
