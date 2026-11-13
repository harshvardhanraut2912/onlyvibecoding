import React, { useState, useEffect } from 'react';
import { 
  ChefHat, 
  Clock, 
  Flame, 
  BellRing, 
  CheckCircle2, 
  Volume2, 
  VolumeX, 
  Utensils, 
  Sparkles,
  RefreshCw,
  LogOut
} from 'lucide-react';
import { useDemo } from './DemoContext.js';
import { ThemeToggle } from '../../components/ThemeToggle.js';

export const DemoKitchenView: React.FC = () => {
  const { kitchenTickets, markTicketStatus } = useDemo();
  const [filter, setFilter] = useState<'all' | 'new' | 'preparing'>('all');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(25);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatElapsed = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSec = sec % 60;
    return `${mins}:${remainingSec < 10 ? '0' : ''}${remainingSec}`;
  };

  const newCount = kitchenTickets.filter((t) => t.ticket_status === 'new').length;
  const preparingCount = kitchenTickets.filter((t) => t.ticket_status === 'preparing').length;

  const visibleTickets = kitchenTickets.filter((t) => {
    if (filter === 'new') return t.ticket_status === 'new';
    if (filter === 'preparing') return t.ticket_status === 'preparing';
    return true;
  });

  const handleStartCooking = (ticketId: string) => {
    markTicketStatus(ticketId, 'preparing');
  };

  const handleMarkReady = (ticketId: string) => {
    markTicketStatus(ticketId, 'ready');
  };

  return (
    <div className="w-full h-full min-h-[580px] bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col justify-between p-3 sm:p-5 overflow-y-auto select-none">
      {/* Top Header - EXACT style from KitchenKDS.tsx */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 p-2.5 sm:p-3 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-sm shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center font-bold shrink-0">
            <ChefHat className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold leading-tight text-slate-900 dark:text-white flex items-center gap-2 truncate">
              Kitchen Display System (KDS)
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Live Station
              </span>
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Station: Main Hot Kitchen • Royal Spice Bistro
            </p>
          </div>
        </div>

        {/* Filters and Controls from KitchenKDS.tsx */}
        <div className="flex items-center gap-2">
          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                filter === 'all'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All ({kitchenTickets.length})
            </button>
            <button
              onClick={() => setFilter('new')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 ${
                filter === 'new'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              New ({newCount})
            </button>
            <button
              onClick={() => setFilter('preparing')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 ${
                filter === 'preparing'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Cooking ({preparingCount})
            </button>
          </div>

          {/* Chime toggle button from KitchenKDS.tsx */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              soundEnabled
                ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-300 dark:border-slate-700'
            }`}
            title={soundEnabled ? 'Chime on' : 'Muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline text-[11px]">{soundEnabled ? 'Chime' : 'Mute'}</span>
          </button>

          {/* Bright/Dark Mode Toggle */}
          <ThemeToggle />
        </div>
      </header>

      {/* Main Ticket Area */}
      <div className="flex-1 py-5">
        {kitchenTickets.length === 0 ? (
          <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-3xl bg-white/50 dark:bg-slate-900/20">
            <Utensils className="w-14 h-14 mb-3 text-slate-300 dark:text-slate-700" />
            <h2 className="text-base font-bold text-slate-700 dark:text-slate-300">No Pending Kitchen Tickets</h2>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Incoming customer orders from Table 1 phone will appear with physical tickets and chime here in real time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pt-3 items-start">
            {visibleTickets.map((t, ti) => {
              const isNew = t.ticket_status === 'new';
              const accent = isNew ? '#f59e0b' : '#6366f1';
              const tilt = ((ti * 7) % 5 - 2) * 0.25;

              return (
                <div
                  key={t.ticket_id}
                  className="kds-bill relative w-full max-w-[20rem] mx-auto sm:max-w-none transition-all duration-300 hover:-translate-y-1"
                  style={{ transform: `rotate(${tilt}deg)` }}
                >
                  {/* Real 3D SVG Binder Clip - EXACT code from KitchenKDS.tsx */}
                  <svg
                    viewBox="0 0 64 44"
                    className="absolute -top-[18px] sm:-top-[22px] left-1/2 -translate-x-1/2 z-20 w-12 h-[32px] sm:w-[60px] sm:h-[40px] drop-shadow-md pointer-events-none"
                    aria-hidden
                  >
                    <defs>
                      <linearGradient id="kdsClipBodyDemo" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#475569" />
                        <stop offset="55%" stopColor="#1e293b" />
                        <stop offset="100%" stopColor="#0f172a" />
                      </linearGradient>
                    </defs>
                    {/* wire handles */}
                    <path d="M15 18 C9 2 21 -1 23 16" fill="none" stroke="#cbd5e1" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M49 18 C55 2 43 -1 41 16" fill="none" stroke="#cbd5e1" strokeWidth="2.6" strokeLinecap="round" />
                    {/* body */}
                    <path d="M6 16 H58 L55 40 H9 Z" fill="url(#kdsClipBodyDemo)" />
                    <path d="M6 16 H58" stroke="#64748b" strokeWidth="1.5" />
                    <rect x="14" y="22" width="36" height="3" rx="1.5" fill="#fff" opacity="0.14" />
                  </svg>

                  {/* Bill Container */}
                  <div style={{ filter: 'drop-shadow(0 10px 16px rgba(15,23,42,0.22))' }}>
                    <div
                      className="relative text-slate-900 flex flex-col rounded-t-xl overflow-hidden font-sans"
                      style={{ background: '#fffdf6', borderTop: `5px solid ${accent}` }}
                    >
                      {/* Ticket Header */}
                      <div className="px-4 pt-6 pb-3 border-b border-dashed border-slate-300">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-slate-400">
                              Kitchen order
                            </div>
                            <div className="text-xl font-black font-mono leading-none mt-1">
                              #{t.ticket_number}
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
                              isNew ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                            }`}
                          >
                            {isNew ? <BellRing className="w-3 h-3" /> : <Flame className="w-3 h-3" />}
                            {isNew ? 'New' : 'Cooking'}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-lg text-xs font-black bg-slate-900 text-white">
                              Table {t.table_number}
                            </span>
                            <span className="text-[11px] font-bold text-slate-500">
                              Round {t.round_number}
                            </span>
                          </div>
                          <span className="flex items-center gap-1 text-xs font-black font-mono px-2 py-1 rounded-lg bg-slate-100 text-slate-700">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {formatElapsed(elapsedSeconds)}
                          </span>
                        </div>

                        {t.order_notes && (
                          <div className="mt-2 p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold">
                            Note: {t.order_notes}
                          </div>
                        )}
                      </div>

                      {/* Items List */}
                      <div className="p-4 space-y-2 max-h-56 overflow-y-auto">
                        {t.items.map((it, idx) => (
                          <div key={idx} className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2 last:border-none last:pb-0">
                            <div className="flex items-start gap-2">
                              <span className="w-5 h-5 rounded-md bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                                {it.quantity}
                              </span>
                              <div>
                                <p className="text-xs font-black text-slate-900 leading-tight">
                                  {it.name_snapshot}
                                </p>
                                {it.variant_name_snapshot && (
                                  <p className="text-[10px] text-slate-500 font-medium">
                                    {it.variant_name_snapshot}
                                  </p>
                                )}
                                {it.modifiers && it.modifiers.length > 0 && (
                                  <p className="text-[10px] text-slate-400">
                                    +{it.modifiers.map((m) => m.name).join(', ')}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Action Button Footer */}
                      <div className="p-3 bg-slate-50 border-t border-slate-200">
                        {isNew ? (
                          <button
                            onClick={() => handleStartCooking(t.ticket_id)}
                            className="w-full py-2.5 px-3 bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all"
                          >
                            <Flame className="w-4 h-4" />
                            <span>Start Cooking</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleMarkReady(t.ticket_id)}
                            className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Mark Food Ready to Serve</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span>⚡ Synchronized in-memory with Table 1 and Waiter Floor</span>
        <span className="font-mono text-[11px] text-slate-400">
          Status: {kitchenTickets.length} active ticket(s)
        </span>
      </div>
    </div>
  );
};
