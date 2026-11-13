import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChefHat, 
  Clock, 
  CheckCircle, 
  Play, 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  LogOut,
  Utensils,
  Trash2,
  Flame,
  BellRing
} from 'lucide-react';
import { kitchenApi, ApiError } from '../../services/api.js';
import { useStaffAuth } from '../../context/StaffAuthContext.js';
import { useTenant } from '../../context/TenantContext.js';
import { ThemeToggle } from '../../components/ThemeToggle.js';
import { VoiceToggle } from '../../components/VoiceToggle.js';
import { useVoiceAnnouncer } from '../../hooks/useVoiceAnnouncer.js';
import { kitchenOrderAnnouncement } from '../../utils/announcements.js';
import { startPolling } from '../../utils/poll.js';

export interface KitchenKDSProps {
  embedded?: boolean;
}

export const KitchenKDS: React.FC<KitchenKDSProps> = ({ embedded = false }) => {
  const { user, logout } = useStaffAuth();
  const { restaurant } = useTenant();
  const navigate = useNavigate();

  const [tickets, setTickets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastTicketCount, setLastTicketCount] = useState(0);
  const [filter, setFilter] = useState<'all' | 'new' | 'preparing'>('all');
  // Optimistic actions awaiting server confirmation: ticketId -> target status ('void' = removed)
  const pending = useRef<Record<string, string>>({});
  // Voice announcements: tickets already seen (so only genuinely new ones are spoken)
  const voice = useVoiceAnnouncer('tts_enabled_kitchen');
  const seenTickets = useRef<Set<string>>(new Set());
  const seenReady = useRef(false);
  const [, setTick] = useState(0);

  // Refresh elapsed timers every 20s
  useEffect(() => {
    const i = setInterval(() => setTick((n) => n + 1), 20000);
    return () => clearInterval(i);
  }, []);

  const counts = useMemo(
    () => ({
      new: tickets.filter((t) => t.ticket_status === 'new').length,
      preparing: tickets.filter((t) => t.ticket_status !== 'new').length
    }),
    [tickets]
  );
  const visible = tickets.filter((t) =>
    filter === 'all' ? true : filter === 'new' ? t.ticket_status === 'new' : t.ticket_status !== 'new'
  );

  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      // AudioContext blocked before interaction
    }
  };

  const loadTickets = async () => {
    try {
      const data = await kitchenApi.getTickets();
      // Apply optimistic state on top of server data so polling never flips a button back
      const serverTickets: any[] = data.tickets || [];
      const serverIds = new Set(serverTickets.map((t) => t.ticket_id));
      Object.keys(pending.current).forEach((id) => {
        const target = pending.current[id];
        const st = serverTickets.find((t) => t.ticket_id === id);
        const gone = (target === 'ready' || target === 'void') && !serverIds.has(id);
        const matched = st && st.ticket_status === target;
        if (gone || matched) delete pending.current[id];
      });
      const newTickets = serverTickets
        .filter((t) => pending.current[t.ticket_id] !== 'ready' && pending.current[t.ticket_id] !== 'void')
        .map((t) => (pending.current[t.ticket_id] ? { ...t, ticket_status: pending.current[t.ticket_id] } : t));
      if (newTickets.length > lastTicketCount && lastTicketCount > 0) {
        playChime();
      }
      setLastTicketCount(newTickets.length);
      setTickets(newTickets);

      // Voice comes AFTER the screen update and runs in the background (no lag on the board).
      // The first load only records existing tickets so a page refresh doesn't re-announce them.
      const fresh = serverTickets.filter((t) => !seenTickets.current.has(t.ticket_id));
      fresh.forEach((t) => seenTickets.current.add(t.ticket_id));
      if (seenReady.current) {
        fresh.forEach((t) => voice.announce(kitchenOrderAnnouncement(t)));
      }
      seenReady.current = true;
    } catch (err: any) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        navigate('/s/login');
        return;
      }
      console.error('Failed to load tickets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
    return startPolling(loadTickets, 5000);
  }, [lastTicketCount]);

  const handleUpdateStatus = async (ticketId: string, status: 'acknowledged' | 'preparing' | 'ready') => {
    if (pending.current[ticketId] === status) return;

    // 1. Instant UI: flip the button / remove the ticket right now
    pending.current[ticketId] = status;
    setTickets((prev) =>
      status === 'ready'
        ? prev.filter((t) => t.ticket_id !== ticketId)
        : prev.map((t) => (t.ticket_id === ticketId ? { ...t, ticket_status: status } : t))
    );

    // 2. Sync with the server in the background
    try {
      await kitchenApi.updateStatus(ticketId, status);
    } catch (err: any) {
      delete pending.current[ticketId];
      alert(err.message || 'Failed to update ticket.');
      loadTickets();
    }
  };

  const handleDeleteTicket = async (ticketId: string, orderNumber: string) => {
    if (!window.confirm(`Are you sure you want to cancel and void Order ${orderNumber}?\n\nIt will be removed from the kitchen board and logged as Cancelled on the Manager Dashboard.`)) {
      return;
    }

    pending.current[ticketId] = 'void';
    setTickets((prev) => prev.filter((t) => t.ticket_id !== ticketId));

    try {
      await kitchenApi.deleteTicket(ticketId, 'Cancelled from Kitchen Display');
    } catch (err: any) {
      delete pending.current[ticketId];
      alert(err.message || 'Failed to cancel order ticket.');
      loadTickets();
    }
  };

  const getMins = (created_at: string) => Math.floor((Date.now() - new Date(created_at).getTime()) / 60000);
  const getElapsedTime = (created_at: string) => {
    const diffMins = getMins(created_at);
    if (diffMins < 1) return 'Just now';
    return `${diffMins}m ago`;
  };

  return (
    <div className={embedded ? "flex-1 flex flex-col font-sans select-none overflow-y-auto" : "min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans select-none transition-colors"}>
      {/* KDS Top Bar */}
      <header className={`sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 ${embedded ? 'px-2.5 sm:px-3 py-1.5' : 'px-3 sm:px-5 py-1.5'} flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-1.5 shrink-0 shadow-sm`}>
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-500 flex items-center justify-center">
            <ChefHat className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xs sm:text-sm font-bold leading-tight text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
              {embedded ? (
                <>
                  <span>Kitchen</span>
                  <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">KDS</span>
                </>
              ) : (
                <>
                  <span className="truncate">{restaurant?.name || 'Kitchen'} <span className="hidden sm:inline">Display System</span><span className="sm:hidden">Kitchen</span></span>
                </>
              )}
              <span className="shrink-0 flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                Live
              </span>
            </h1>
            {!embedded && (
              <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">Head Chef: {user?.fullName || 'Staff'}</p>
            )}
          </div>
        </div>

        {/* Filter tabs: always visible */}
        <div className="order-last sm:order-none w-full sm:w-auto grid grid-cols-3 sm:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-[11px] sm:text-xs font-bold">
          {([
            ['all', 'All', tickets.length],
            ['new', 'New', counts.new],
            ['preparing', 'Cooking', counts.preparing]
          ] as const).map(([key, label, count]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 py-1 rounded-md transition-colors ${
                filter === key
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {label}
              <span
                className={`min-w-[16px] h-4 px-1 rounded-full text-[9px] sm:text-[10px] leading-4 text-center ${
                  filter === key
                    ? key === 'new'
                      ? 'bg-amber-500 text-white'
                      : key === 'preparing'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {!embedded && <ThemeToggle />}
          <VoiceToggle enabled={voice.enabled} available={voice.available} speaking={voice.speaking} onChange={voice.setEnabled} />
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-colors ${
              soundEnabled
                ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-300 dark:border-slate-700'
            }`}
            title={soundEnabled ? 'Chime on' : 'Muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline text-[11px]">{soundEnabled ? 'Chime' : 'Mute'}</span>
          </button>

          {!embedded && (
            <button
              onClick={logout}
              className="p-1.5 sm:p-2 rounded-lg border border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Tickets Scrollable Grid */}
      <main className={`flex-1 ${embedded ? 'px-2.5 sm:px-4 pt-2.5 sm:pt-4' : 'px-3 sm:px-6 pt-3 sm:pt-6'} pb-[max(1.5rem,env(safe-area-inset-bottom))] overflow-y-auto`}>
        {isLoading ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <RefreshCw className="w-10 h-10 mb-3 text-slate-400 animate-spin" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Loading kitchen tickets...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <Utensils className="w-16 h-16 mb-4 text-slate-300 dark:text-slate-700" />
            <h2 className="text-xl font-bold text-slate-600 dark:text-slate-300">No Pending Kitchen Tickets</h2>
            <p className="text-xs text-slate-500 mt-1">Incoming QR &amp; Waiter orders will chime here in real time.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-x-5 sm:gap-x-6 gap-y-7 sm:gap-y-9 pt-4 sm:pt-5">
            {visible.map((t, ti) => {
              const mins = getMins(t.created_at);
              const isUrgent = mins >= 15;
              const isWarn = mins >= 10 && !isUrgent;
              const isNew = t.ticket_status === 'new';
              const tableLabel =
                t.order_type === 'dine_in'
                  ? `Table ${t.table_number ? String(t.table_number).replace(/^T-0?/, '') : ''}`
                  : 'Takeaway';
              const accent = isNew ? '#f59e0b' : '#6366f1';
              const tilt = ((ti * 7) % 5 - 2) * 0.25;
              const itemCount = (t.items || []).reduce((n: number, it: any) => n + (it.quantity || 0), 0);

              return (
                <div
                  key={t.ticket_id}
                  className="kds-bill relative w-full max-w-[20rem] mx-auto sm:max-w-none sm:[transform:rotate(var(--tilt))]"
                  style={{ ['--tilt' as any]: `${tilt}deg` }}
                >
                  {/* binder clip */}
                  <svg
                    viewBox="0 0 64 44"
                    className="absolute -top-[18px] sm:-top-[26px] left-1/2 -translate-x-1/2 z-20 w-11 h-[30px] sm:w-[68px] sm:h-[46px] drop-shadow-md pointer-events-none"
                    aria-hidden
                  >
                    <defs>
                      <linearGradient id="kdsClipBody" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#475569" />
                        <stop offset="55%" stopColor="#1e293b" />
                        <stop offset="100%" stopColor="#0f172a" />
                      </linearGradient>
                    </defs>
                    {/* wire handles */}
                    <path d="M15 18 C9 2 21 -1 23 16" fill="none" stroke="#cbd5e1" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M49 18 C55 2 43 -1 41 16" fill="none" stroke="#cbd5e1" strokeWidth="2.6" strokeLinecap="round" />
                    {/* body */}
                    <path d="M6 16 H58 L55 40 H9 Z" fill="url(#kdsClipBody)" />
                    <path d="M6 16 H58" stroke="#64748b" strokeWidth="1.5" />
                    <rect x="14" y="22" width="36" height="3" rx="1.5" fill="#fff" opacity="0.14" />
                  </svg>

                  <div style={{ filter: 'drop-shadow(0 10px 16px rgba(15,23,42,0.28))' }}>
                    <div
                      className={`relative text-slate-900 flex flex-col rounded-t-md ${isUrgent ? 'ring-2 ring-rose-500' : ''}`}
                      style={{ background: '#fffdf6', borderTop: `5px solid ${accent}` }}
                    >
                      {/* Header */}
                      <div className="px-3.5 sm:px-4 pt-5 sm:pt-6 pb-2.5 sm:pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-slate-400">Kitchen order</div>
                            <div className="text-xl sm:text-2xl font-black font-mono leading-none mt-1">{t.ticket_number}</div>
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
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-black ${
                                t.order_type === 'dine_in' ? 'bg-slate-900 text-white' : 'bg-amber-500 text-white'
                              }`}
                            >
                              {tableLabel}
                            </span>
                            {t.round_number > 1 && (
                              <span className="text-[11px] font-bold text-slate-500">Round {t.round_number}</span>
                            )}
                          </div>
                          <span
                            className={`flex items-center gap-1 text-xs sm:text-sm font-black font-mono px-2 py-1 rounded-lg ${
                              isUrgent
                                ? 'bg-rose-100 text-rose-700'
                                : isWarn
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            {mins < 1 ? 'Now' : `${mins}m`}
                          </span>
                        </div>
                        <div className="mt-2 text-[11px] text-slate-400 font-mono">
                          #{t.order_number} · {itemCount} {itemCount === 1 ? 'item' : 'items'}
                        </div>
                      </div>

                      {/* perforation */}
                      <div className="relative">
                        <div className="border-t-2 border-dashed border-slate-300" />
                        <span className="absolute -left-2 -top-2 w-4 h-4 rounded-full bg-slate-100 dark:bg-slate-950" />
                        <span className="absolute -right-2 -top-2 w-4 h-4 rounded-full bg-slate-100 dark:bg-slate-950" />
                      </div>

                      {/* Items */}
                      <div className="px-3.5 sm:px-4 py-3 space-y-3 sm:max-h-80 sm:overflow-y-auto" style={{ backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 31px, rgba(96,165,250,0.14) 31px, rgba(96,165,250,0.14) 32px)' }}>
                        {t.items?.map((item: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-3">
                            <div className="relative shrink-0">
                              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
                                {item.image_url ? (
                                  <img src={item.image_url} alt="" loading="lazy" className="w-full h-full object-cover" />
                                ) : (
                                  <Utensils className="w-5 h-5 sm:w-6 sm:h-6 text-slate-300" />
                                )}
                              </div>
                              <span className="absolute -top-1.5 -left-1.5 sm:-top-2 sm:-left-2 min-w-[24px] sm:min-w-[28px] h-6 sm:h-7 px-1 sm:px-1.5 rounded-md sm:rounded-lg bg-slate-900 text-white text-xs sm:text-sm font-black flex items-center justify-center border-2 border-[#fffdf6]">
                                {item.quantity}×
                              </span>
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start gap-1.5">
                                <span
                                  className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                                    item.dietary_type === 'non_veg' ? 'bg-rose-500' : item.dietary_type === 'egg' ? 'bg-amber-500' : 'bg-emerald-500'
                                  }`}
                                />
                                <span className="text-sm sm:text-base font-black leading-tight">{item.name_snapshot}</span>
                              </div>
                              {item.variant_name_snapshot && (
                                <div className="text-xs text-slate-500 mt-0.5">
                                  Portion: <span className="font-bold text-slate-800">{item.variant_name_snapshot}</span>
                                </div>
                              )}
                              {item.modifiers && item.modifiers.length > 0 && (
                                <div className="text-[11px] font-bold text-amber-700 mt-0.5">
                                  + {item.modifiers.map((m: any) => m.name).join(', ')}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}

                        {t.order_notes && (
                          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 text-xs font-bold">
                            Note: {t.order_notes}
                          </div>
                        )}
                      </div>

                      {/* perforation */}
                      <div className="border-t-2 border-dashed border-slate-300" />

                      {/* Actions */}
                      <div className="p-3 sm:p-3.5 pb-3.5 sm:pb-4 flex items-center gap-2">
                        {t.ticket_status === 'new' ? (
                          <button
                            onClick={() => handleUpdateStatus(t.ticket_id, 'preparing')}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white font-black py-3 sm:py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2"
                          >
                            <Play className="w-4 h-4 fill-white" />
                            Start Cooking
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUpdateStatus(t.ticket_id, 'ready')}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-black py-3 sm:py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Mark Ready
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteTicket(t.ticket_id, t.order_number)}
                          className="px-3.5 py-3 sm:py-3.5 rounded-xl border border-rose-300 text-rose-600 hover:bg-rose-50 active:scale-[0.98] font-bold text-xs flex items-center gap-1.5 transition-all shrink-0"
                          title="Cancel & Void Order from Kitchen (Logged on Manager Dashboard)"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Void</span>
                        </button>
                      </div>
                    </div>

                    {/* torn bottom edge */}
                    <div
                      className="h-3 w-full"
                      style={{
                        background:
                          'linear-gradient(-135deg, transparent 6px, #fffdf6 0) 0 0 / 14px 14px repeat-x, linear-gradient(135deg, transparent 6px, #fffdf6 0) 0 0 / 14px 14px repeat-x'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
