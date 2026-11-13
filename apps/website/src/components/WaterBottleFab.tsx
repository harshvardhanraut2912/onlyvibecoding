import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCart } from '../context/CartContext.js';
import { customerApi } from '../services/api.js';
import { WaterBottleIcon } from './WaterBottleIcon.js';

/**
 * Water bottle peeking from the right edge, just under the navigation bar, on every customer page.
 * Tap -> it peeks out further and a bottom bar offers "Call waiter with water".
 * A table can call as many times as it likes.
 */
export const WaterBottleFab: React.FC = () => {
  const { pathname } = useLocation();
  const { tableContext } = useCart();
  const [peek, setPeek] = useState(false);
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onCustomerPage =
    pathname.startsWith('/u/customer') &&
    !pathname.startsWith('/u/customer/table') &&
    !pathname.startsWith('/u/customer/receipt');
  if (!onCustomerPage) return null;

  const isMenu = pathname.startsWith('/u/customer/menu');
  const top = isMenu ? 'top-[8.4rem]' : 'top-[3.8rem]';

  const flash = (text: string) => {
    setMsg(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(null), 4000);
  };

  const callWater = async () => {
    if (busy) return;
    if (!tableContext.tableId) {
      setPeek(false);
      flash('Scan your table QR to order water.');
      return;
    }
    setBusy(true);
    try {
      await customerApi.requestService({
        table_id: tableContext.tableId,
        table_session_id: tableContext.sessionId || undefined,
        request_type: 'water',
        notes: 'Water bottle'
      });
      setCount((n) => n + 1);
      setPeek(false);
      flash('Water bottle requested. Staff is on the way!');
    } catch (err: any) {
      setPeek(false);
      flash(err?.message || 'Could not call staff. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* tap outside to tuck the bottle back */}
      {peek && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/35 backdrop-blur-md animate-fade-in"
          onClick={() => setPeek(false)}
        />
      )}

      <button
        type="button"
        onClick={() => setPeek((p) => !p)}
        aria-label="Order a water bottle"
        className={`fixed ${top} right-0 z-40 w-[5.5rem] h-28 flex items-center justify-start ${peek ? 'water-peek-open' : 'water-peek'}`}
      >
        {/* faint static bluish backdrop */}
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-sky-400/25 blur-xl" />
        <span className="relative block w-[4.25rem] h-24 -rotate-[62deg] origin-center drop-shadow-[0_6px_8px_rgba(14,116,144,0.35)]">
          <WaterBottleIcon className="w-full h-full" capColor="#e11d48" />
        </span>
        {count > 0 && (
          <span className="absolute top-3 left-2 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-slate-900">
            {count}
          </span>
        )}
      </button>

      {msg && (
        <div className={`fixed ${top} right-24 z-40 max-w-[13rem] px-3 py-2 rounded-xl bg-slate-900 text-white text-[11px] font-semibold shadow-lg animate-fade-in`}>
          {msg}
        </div>
      )}

      {/* Bottom bar: call waiter with water */}
      <div
        className={`fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 ease-out ${peek ? 'translate-y-0' : 'translate-y-full pointer-events-none'}`}
        aria-hidden={!peek}
      >
        <div className="mx-auto max-w-xl bg-white dark:bg-slate-900 border-t border-rose-100 dark:border-slate-800 rounded-t-3xl shadow-[0_-12px_30px_rgba(15,23,42,0.18)] px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 flex items-center justify-center shrink-0">
                <WaterBottleIcon className="w-5 h-8 -rotate-12" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-black text-slate-900 dark:text-white">Need a water bottle?</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {tableContext.tableNumber ? `Table ${String(tableContext.tableNumber).replace(/^T-0?/i, '')} · ` : ''}any charge is added to your bill
                </div>
              </div>
            </div>
            <button onClick={() => setPeek(false)} className="p-1.5 text-slate-400" aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={callWater}
            disabled={busy}
            className="w-full py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white text-sm font-black disabled:opacity-60 transition-all"
          >
            {busy ? 'Calling waiter...' : count > 0 ? 'Call waiter with another water bottle' : 'Call waiter with water'}
          </button>
        </div>
      </div>
    </>
  );
};
