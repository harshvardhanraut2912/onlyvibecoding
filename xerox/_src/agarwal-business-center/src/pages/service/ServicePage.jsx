import React, { useState, useMemo, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ListOrdered, 
  Printer, 
  Tag, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut, 
  Search, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  TrendingUp, 
  FileText, 
  Check, 
  X, 
  Eye, 
  Edit3, 
  ArrowUpRight, 
  ShieldCheck,
  Sparkles,
  Wifi,
  Bell,
  Sliders,
  DollarSign,
  MoreHorizontal,
  ChevronRight
} from 'lucide-react';
import { clientConfig } from '../../client.config.js';
import { useDemoStore } from '../../store/demoStore.jsx';
import { RealDocumentPreview } from '@shared/components/DocumentPreview.jsx';

export default function ServicePage() {
  const { 
    orders, 
    printers, 
    pricing, 
    services, 
    customers, 
    analytics,
    isQueuePaused, 
    setIsQueuePaused, 
    autoPrintEnabled, 
    setAutoPrintEnabled,
    updateOrderStatus,
    updatePrinter,
    updatePriceToken,
    resetDemoData,
    simTick,
    liveToast,
    clearLiveToast
  } = useDemoStore();

  // Simulated Auth
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem('agarwal_demo_auth') === 'true';
    } catch {
      return true;
    }
  });

  const { tab } = useParams();
  const navigate = useNavigate();
  const validTabs = ['dashboard', 'orders', 'printers', 'pricing', 'customers', 'reports', 'settings'];
  const [activeTab, setActiveTab] = useState(tab && validTabs.includes(tab) ? tab : 'dashboard');

  useEffect(() => {
    if (tab && validTabs.includes(tab)) {
      setActiveTab(tab);
    }
  }, [tab]);

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    navigate(`/service/${tabId}`);
  };

  // Orders view filters & state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('all'); // 'all' | 'queued' | 'printing' | 'completed' | 'failed'
  const [selectedId, setSelectedId] = useState(null);
  const selectedOrder = orders.find((o) => o.id === selectedId) || (typeof window !== 'undefined' && window.innerWidth >= 1024 ? orders[0] : null) || null;
  const setSelectedOrder = (o) => setSelectedId(o?.id || null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  // Live ticker: re-render for progress bars + drive the simulated counter workflow
  const [nowTs, setNowTs] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowTs(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!autoPrintEnabled) return;
    const t = setInterval(() => simTick(), 2200);
    return () => clearInterval(t);
  }, [autoPrintEnabled, simTick]);

  const progressOf = (o) => {
    if (o.status !== 'printing') return 0;
    const pct = ((nowTs - (o.statusSince || nowTs)) / (o.printDuration || 9000)) * 100;
    return Math.max(6, Math.min(98, Math.round(pct)));
  };
  const statusCls = (st) =>
    st === 'printing' ? 'bg-amber-100 text-amber-800' :
    st === 'completed' ? 'bg-emerald-100 text-emerald-800' :
    st === 'failed' ? 'bg-red-100 text-red-800' :
    st === 'ready_to_print' ? 'bg-sky-100 text-sky-800' :
    'bg-slate-100 text-slate-700';
  const activeCount = orders.filter((o) => o.status === 'queued' || o.status === 'printing' || o.status === 'ready_to_print').length;
  const printingCount = orders.filter((o) => o.status === 'printing').length;
  const readyCount = orders.filter((o) => o.status === 'ready_to_print').length;
  const queuedCount = orders.filter((o) => o.status === 'queued').length;

  // Printer rescan loading state
  const [isRescanning, setIsRescanning] = useState(false);

  // Customer drawer state
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerSearch, setCustomerSearch] = useState('');

  // Editable pricing local state
  const [editingPriceKey, setEditingPriceKey] = useState(null);
  const [editPriceVal, setEditPriceVal] = useState('');

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchSearch = (o.customerName?.toLowerCase() || '').includes(orderSearch.toLowerCase()) ||
        (o.token?.toLowerCase() || '').includes(orderSearch.toLowerCase()) ||
        (o.fileName?.toLowerCase() || '').includes(orderSearch.toLowerCase());
      const matchFilter = orderFilter === 'all' ? true : o.status === orderFilter;
      return matchSearch && matchFilter;
    });
  }, [orders, orderSearch, orderFilter]);

  const handleLogin = (e) => {
    e.preventDefault();
    try {
      sessionStorage.setItem('agarwal_demo_auth', 'true');
    } catch {}
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem('agarwal_demo_auth');
    } catch {}
    setIsAuthenticated(false);
  };

  const renderOrderDetail = () => (
    <>
      {selectedOrder ? (
                      <>
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Order Detail</span>
                            <h4 className="text-lg font-black text-slate-900 font-mono">{selectedOrder.token}</h4>
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${statusCls(selectedOrder.status)}`}>
                            {selectedOrder.status.replace(/_/g, ' ')}
                          </span>
                        </div>

                        {/* Customer & Document Info */}
                        <div className="space-y-2 text-xs text-slate-600">
                          <div className="flex justify-between">
                            <span>Customer:</span>
                            <span className="font-bold text-slate-900">{selectedOrder.customerName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Phone:</span>
                            <span className="font-semibold text-slate-800">{selectedOrder.customerPhone}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>File:</span>
                            <span className="font-semibold text-slate-800 truncate max-w-[180px]">{selectedOrder.fileName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Color & Size:</span>
                            <span className="font-semibold">{selectedOrder.settings?.colorMode?.toUpperCase() || 'B&W'} · {selectedOrder.settings?.paperSize?.toUpperCase() || 'A4'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Sides:</span>
                            <span className="font-semibold">{selectedOrder.settings?.sides === 'duplex' ? 'Duplex (Two-Sided)' : 'Single-Sided'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Copies:</span>
                            <span className="font-bold text-slate-900">{selectedOrder.settings?.copies || 1}</span>
                          </div>
                          <div className="pt-2 border-t border-slate-100 flex justify-between font-black text-sm text-slate-900">
                            <span>Total Amount:</span>
                            <span className="text-brand-d font-mono text-base">₹{selectedOrder.totalAmount}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="pt-3 border-t border-slate-100 space-y-2">
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(selectedOrder.id, 'printing')}
                              className="py-2.5 rounded-xl bg-brand hover:bg-brand-d text-white font-bold transition-colors"
                            >
                              Dispatch Print
                            </button>
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(selectedOrder.id, 'ready_to_print')}
                              className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors"
                            >
                              Mark Ready
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(selectedOrder.id, 'cancelled')}
                            className="w-full py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold"
                          >
                            Cancel Order
                          </button>
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-slate-400 text-center py-12">Select an order from the list to view specifications.</p>
                    )}
    </>
  );

  // 1. If not logged in, render the iOS-style login sheet
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#DCEBFF] via-[#EAF2FF] to-[#F5F8FD] flex items-center justify-center p-4 font-sans text-slate-900">
        <div className="max-w-sm w-full bg-white/80 backdrop-blur-2xl border border-white/70 p-7 rounded-[32px] shadow-[0_30px_70px_-25px_rgba(0,70,190,0.35)] space-y-6 text-center">
          <img
            src={clientConfig.logo}
            alt={clientConfig.name}
            className="w-20 h-20 object-contain rounded-[22px] mx-auto border border-slate-200/70 p-1.5 bg-white shadow-md"
          />

          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">{clientConfig.name}</h2>
            <p className="text-sm text-slate-500 mt-1">Counter Staff & Manager Terminal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div className="rounded-2xl bg-slate-100/80 divide-y divide-slate-200/80 overflow-hidden">
              <div className="px-4 py-2.5">
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Demo Email</label>
                <input
                  type="text"
                  readOnly
                  defaultValue={clientConfig.demoAuth.email}
                  className="w-full bg-transparent text-sm font-medium text-slate-900 focus:outline-none mt-0.5"
                />
              </div>
              <div className="px-4 py-2.5">
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Demo Password</label>
                <input
                  type="password"
                  readOnly
                  defaultValue={clientConfig.demoAuth.password}
                  className="w-full bg-transparent text-sm font-medium text-slate-900 focus:outline-none mt-0.5"
                />
              </div>
            </div>

            <div className="px-3.5 py-3 rounded-2xl bg-brand/10 text-[12px] text-brand-d font-medium leading-snug">
              Demo credentials are pre-filled. Tap Enter to open the management desk.
            </div>

            <button
              type="submit"
              className="w-full h-[52px] rounded-2xl bg-gradient-to-b from-[#2F95FF] to-brand hover:to-[#0069E0] font-semibold text-[15px] text-white shadow-lg shadow-brand/30 active:scale-[0.98] transition-all cursor-pointer"
            >
              Enter Counter Demo Panel
            </button>
          </form>

          <Link to="/" className="text-sm text-brand font-medium block">
            Return to Demo Landing
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] w-full bg-white text-slate-900 font-sans flex flex-col select-none overflow-hidden">
      {/* Real-time Toast when Customer places order from another tab */}
      {liveToast && (
        <div className="fixed top-3 right-3 left-3 sm:left-auto sm:top-5 sm:right-5 z-50 bg-slate-900/90 backdrop-blur-xl text-white p-3.5 px-4 rounded-3xl shadow-2xl border border-white/10 flex items-center gap-3 animate-pop-in">
          <Sparkles className="w-5 h-5 text-amber-400 animate-spin" />
          <div>
            <p className="text-xs font-bold leading-tight">{liveToast.message}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Live Cross-Tab Sync via BroadcastChannel</p>
          </div>
          <button
            onClick={clearLiveToast}
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-xs ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* macOS Window Shell */}
      <div className="flex-1 min-h-0 w-full flex flex-col bg-white">
        {/* Window Titlebar */}
        <div className="mac-titlebar justify-between shrink-0 !h-14 !px-3 sm:!px-5 pt-[env(safe-area-inset-top)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src={clientConfig.logo} alt="Logo" className="w-7 h-7 object-contain shrink-0" />
            <span className="font-bold text-xs sm:text-sm text-slate-800 truncate">
              <span className="sm:hidden">{clientConfig.shortName}</span>
              <span className="hidden sm:inline">{clientConfig.name} · Counter Management Suite</span>
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-xs shrink-0">
            <span className="flex items-center gap-1.5 text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] border border-emerald-200">
              <span className="relative flex w-2 h-2">
                <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
              </span>
              <span className="hidden sm:inline">Print Worker Connected</span>
              <span className="sm:hidden">LIVE</span>
            </span>
            <Link
              to="/customer"
              target="_blank"
              className="hidden sm:flex text-[11px] text-brand hover:underline font-bold items-center gap-1"
            >
              <span>Open Customer Screen</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Main Body: Frosted Sidebar + Main Stage */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* macOS Frosted Sidebar */}
          <aside className="mac-sidebar hidden md:flex w-60 p-3.5 flex-col justify-between shrink-0 overflow-y-auto">
            <div className="space-y-4">
              {/* Brand Snapshot */}
              <div className="p-2.5 rounded-2xl bg-white/70 border border-slate-200/80 flex items-center gap-2.5 shadow-2xs">
                <img
                  src={clientConfig.logo}
                  alt={clientConfig.name}
                  className="w-9 h-9 object-contain rounded-xl p-0.5 bg-white border border-slate-200"
                />
                <div className="min-w-0">
                  <h3 className="font-extrabold text-xs text-slate-900 truncate">{clientConfig.shortName}</h3>
                  <span className="text-[10px] text-slate-400 font-mono block">Station #1 (Desk)</span>
                </div>
              </div>

              {/* Navigation Items */}
              <nav className="flex flex-col gap-1 text-xs font-semibold">
                {[
                  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                  { id: 'orders', label: 'Orders Queue', icon: ListOrdered, badge: activeCount },
                  { id: 'printers', label: 'Printers Fleet', icon: Printer, badge: `${printers.filter(p => p.status !== 'offline').length}/${printers.length}` },
                  { id: 'pricing', label: 'Services & Pricing', icon: Tag },
                  { id: 'customers', label: 'Customer Directory', icon: Users, badge: customers.length },
                  { id: 'reports', label: 'Reports & Revenue', icon: BarChart3 },
                  { id: 'settings', label: 'Desk Settings', icon: Settings }
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      className={`shrink-0 md:shrink w-auto md:w-full px-3 py-2 rounded-xl flex items-center justify-between transition-all text-left ${
                        isActive
                          ? 'bg-brand text-white font-bold shadow-xs'
                          : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                        <span className="whitespace-nowrap">{item.label}</span>
                      </div>
                      {item.badge !== undefined && (
                        <span
                          className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Sidebar Footer: Print Desk Status & Account */}
            <div className="pt-4 border-t border-slate-200/70 space-y-2.5">
              <div className="p-2.5 rounded-xl bg-white/60 border border-slate-200/70 text-[11px] space-y-1.5">
                <div className="flex items-center justify-between font-bold text-slate-700">
                  <span>Printers Online</span>
                  <span className="text-emerald-600 font-mono">4 Connected</span>
                </div>
                <div className="flex gap-1.5">
                  {printers.map((pr) => (
                    <div
                      key={pr.id}
                      title={`${pr.name} (${pr.status})`}
                      className={`flex-1 h-1.5 rounded-full ${
                        pr.status === 'printing'
                          ? 'bg-brand animate-pulse'
                          : pr.status === 'ready'
                          ? 'bg-emerald-500'
                          : 'bg-amber-400'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-brand-d text-white font-bold flex items-center justify-center text-[10px]">
                    OA
                  </div>
                  <span className="text-[11px] font-bold text-slate-700">Owner Console</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out of demo"
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-500"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </aside>

          {/* Main Stage Content */}
          <main className="flex-1 min-h-0 bg-[#F8FAFC] p-3 sm:p-5 lg:p-6 overflow-y-auto overscroll-contain pb-24 md:pb-6">
            {/* VIEW 1: DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Top KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
                  {[
                    { label: "Today's Revenue", val: `₹${analytics.todayRevenue}`, sub: '+18% vs yesterday', icon: DollarSign, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
                    { label: 'Orders Processed', val: analytics.todayOrders, sub: 'Updating live', icon: ListOrdered, color: 'text-brand-d bg-brand-l border-brand/20' },
                    { label: 'Pages Printed', val: analytics.pagesPrintedToday, sub: 'B&W + Colour combined', icon: FileText, color: 'text-sky-600 bg-sky-50 border-sky-200' },
                    { label: 'Avg Turnaround', val: `${analytics.avgTurnaroundMinutes}m`, sub: 'Peak queue: 4 mins', icon: Clock, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
                    { label: 'Active Queue', val: activeCount, sub: `${printingCount} printing · ${readyCount} ready · ${queuedCount} queued`, icon: Printer, color: 'text-amber-600 bg-amber-50 border-amber-200' }
                  ].map((kpi, idx) => {
                    const Icon = kpi.icon;
                    return (
                      <div key={idx} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
                        <div className="flex items-center justify-between text-slate-400">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{kpi.label}</span>
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center border ${kpi.color}`}>
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                        </div>
                        <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono">{kpi.val}</div>
                        <p className="text-[10px] text-slate-400">{kpi.sub}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Revenue Charts & Breakdown */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                  {/* Revenue Last 7 Days (Hand-rolled crisp SVG) */}
                  <div className="lg:col-span-2 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">Revenue & Page Volume Trend (7 Days)</h4>
                        <p className="text-[11px] text-slate-400">Daily shop earnings from Xerox, Colour Prints & Bindings</p>
                      </div>
                      <span className="text-xs font-bold text-brand bg-brand-l px-2.5 py-1 rounded-xl">
                        Total ₹21,630
                      </span>
                    </div>

                    <div className="h-48 w-full flex items-end gap-3 pt-6 pb-2 px-2 border-b border-slate-100">
                      {analytics.revenueLast7Days.map((d, i) => {
                        const maxRev = 4500;
                        const heightPct = Math.round((d.revenue / maxRev) * 100);
                        const isToday = d.day === 'Today';
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group h-full justify-end">
                            <span className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                              ₹{d.revenue}
                            </span>
                            <div
                              className={`w-full max-w-[34px] rounded-t-xl transition-all ${
                                isToday ? 'bg-brand' : 'bg-slate-200 hover:bg-brand-d'
                              }`}
                              style={{ height: `${heightPct}%` }}
                            />
                            <span className={`text-[11px] font-bold ${isToday ? 'text-brand' : 'text-slate-500'}`}>
                              {d.day}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Service Mix Donut Breakdown */}
                  <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">Service Breakdown</h4>
                      <p className="text-[11px] text-slate-400">Distribution by revenue share</p>
                    </div>

                    <div className="space-y-3 pt-2">
                      {analytics.serviceDistribution.map((item, idx) => (
                        <div key={idx} className="space-y-1 text-xs">
                          <div className="flex justify-between font-semibold">
                            <span className="text-slate-700">{item.name}</span>
                            <span className="font-mono text-slate-900">{item.percent}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Queue Snapshot + Quick Actions */}
                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">Live Counter Queue Snapshot</h4>
                      <p className="text-[11px] text-slate-400">Top active jobs waiting or currently printing</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => selectTab('orders')}
                      className="text-xs font-bold text-brand hover:underline"
                    >
                      View All Orders ({orders.length}) →
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {[...orders].sort((a, b) => ({ printing: 0, ready_to_print: 1, queued: 2, failed: 4, completed: 3 }[a.status] ?? 5) - ({ printing: 0, ready_to_print: 1, queued: 2, failed: 4, completed: 3 }[b.status] ?? 5)).slice(0, 6).map((o) => (
                      <div key={o.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-12 sm:w-14 shrink-0 font-mono font-black text-brand-d">{o.token}</span>
                          <div className="min-w-0">
                            <h5 className="font-bold text-slate-900 truncate max-w-[150px] sm:max-w-xs">{o.fileName}</h5>
                            <p className="text-[11px] text-slate-400">{o.customerName} · {o.settings?.colorMode?.toUpperCase() || 'B&W'}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono font-bold text-slate-900">₹{o.totalAmount}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${statusCls(o.status)} ${o.status === 'printing' ? 'animate-pulse' : ''}`}>
                            {o.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 2: ORDERS QUEUE (Port of Reference Manager) */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                {/* Header & Controls Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-base text-slate-900">Orders Desk</h3>
                    <span className="text-xs text-slate-400">· {filteredOrders.length} orders listed</span>
                    <span className="ml-1 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />LIVE</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative flex-1 sm:w-64 min-w-0">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search token, customer or file..."
                        value={orderSearch}
                        onChange={e => setOrderSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:border-brand"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsQueuePaused(!isQueuePaused)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                        isQueuePaused
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isQueuePaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                      <span>{isQueuePaused ? 'Resume Queue' : 'Pause Queue'}</span>
                    </button>
                  </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs font-semibold scrollbar-none">
                  {['all', 'queued', 'ready_to_print', 'printing', 'completed', 'failed'].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setOrderFilter(f)}
                      className={`px-3 py-1.5 rounded-xl capitalize transition-all ${
                        orderFilter === f
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {f.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>

                {/* Table & Detail Split */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:items-start">
                  {/* Order List Table */}
                  <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="divide-y divide-slate-100 lg:max-h-[calc(100dvh-250px)] lg:overflow-y-auto">
                      {filteredOrders.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-400">
                          No print orders match the current filter.
                        </div>
                      ) : (
                        filteredOrders.map((o) => {
                          const isSelected = selectedOrder?.id === o.id;
                          return (
                            <div
                              key={o.id}
                              onClick={() => { setSelectedOrder(o); setMobileDetailOpen(true); }}
                              className={`px-3 py-3 sm:p-4 cursor-pointer transition-colors animate-[fadeIn_.4s_ease] ${
                                isSelected ? 'lg:bg-brand-l/40 lg:border-l-4 border-brand' : 'hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="w-12 sm:w-16 font-mono font-black text-xs text-brand-d shrink-0">
                                    {o.token}
                                  </span>
                                  <div className="min-w-0">
                                    <h4 className="font-bold text-xs text-slate-900 truncate max-w-[150px] sm:max-w-xs">
                                      {o.fileName}
                                    </h4>
                                    <p className="text-[11px] text-slate-400 truncate max-w-[170px] sm:max-w-none">
                                      {o.customerName} · {o.settings?.copies || 1} copies · {o.settings?.colorMode?.toUpperCase() || 'B&W'}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1 sm:gap-3 shrink-0">
                                  <span className="font-mono font-bold text-xs text-slate-900">₹{o.totalAmount}</span>
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap ${statusCls(o.status)} ${o.status === 'printing' ? 'animate-pulse' : ''}`}>
                                    {o.status.replace(/_/g, ' ')}
                                  </span>
                                </div>
                              </div>
                              {o.status === 'printing' && (
                                <div className="mt-2 ml-[60px] sm:ml-[76px] flex items-center gap-2">
                                  <div className="flex-1 h-1.5 rounded-full bg-amber-100 overflow-hidden">
                                    <div className="h-full rounded-full bg-amber-500 transition-all duration-500" style={{ width: `${progressOf(o)}%` }} />
                                  </div>
                                  <span className="text-[10px] font-mono font-bold text-amber-700 w-8 text-right">{progressOf(o)}%</span>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Order Detail Pane (desktop) */}
                  <div className="hidden lg:block bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 lg:sticky lg:top-0">
                    {renderOrderDetail()}
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 3: PRINTERS FLEET */}
            {activeTab === 'printers' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-black text-base text-slate-900">Commercial Printer Fleet</h3>
                    <p className="text-xs text-slate-400">Direct USB & LAN IP connected print engines at counter</p>
                  </div>

                  <button
                    type="button"
                    disabled={isRescanning}
                    onClick={() => {
                      setIsRescanning(true);
                      setTimeout(() => setIsRescanning(false), 900);
                    }}
                    className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-all"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${isRescanning ? 'animate-spin text-brand' : ''}`} />
                    <span>{isRescanning ? 'Scanning Network...' : 'Rescan Printers'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {printers.map((pr) => (
                    <div key={pr.id} className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${
                              pr.status === 'printing' ? 'bg-amber-500 animate-ping' :
                              pr.status === 'ready' ? 'bg-emerald-500' : 'bg-slate-400'
                            }`} />
                            <h4 className="font-bold text-sm text-slate-900">{pr.name}</h4>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">{pr.category} · {pr.ip}</p>
                          {pr.currentJob && <p className="text-[11px] text-amber-700 font-semibold mt-1 truncate">▶ {pr.currentJob}</p>}
                        </div>

                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          pr.status === 'printing' ? 'bg-amber-100 text-amber-800' :
                          pr.status === 'ready' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {pr.status}
                        </span>
                      </div>

                      {/* Toner & Paper Bars */}
                      <div className="space-y-2 text-xs">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-500">Toner / Ink Level</span>
                            <span className="font-mono font-bold text-slate-800">{pr.tonerLevel}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full bg-brand" style={{ width: `${pr.tonerLevel}%` }} />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-500">Paper Tray Level</span>
                            <span className="font-mono font-bold text-slate-800">{pr.paperTrayLevel}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full bg-slate-400" style={{ width: `${pr.paperTrayLevel}%` }} />
                          </div>
                        </div>
                      </div>

                      {/* Mode & Action */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-medium">Assigned Mode:</span>
                        <div className="flex gap-1">
                          {['bw', 'color', 'inactive'].map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => updatePrinter(pr.id, { mode: m })}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                                pr.mode === m
                                  ? 'bg-brand text-white'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Worker Enrollment Panel */}
                <div className="p-4 rounded-2xl bg-sky-950/5 border border-sky-200/80 flex items-center justify-between text-xs text-slate-700">
                  <div className="space-y-0.5">
                    <span className="font-bold text-brand-d">Xerox Print Worker Terminal</span>
                    <p className="text-[11px] text-slate-500">Enrollment pairing code: <strong className="font-mono text-slate-900">AGW-7742-XF</strong></p>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    Daemon Active
                  </span>
                </div>
              </div>
            )}

            {/* VIEW 4: SERVICES & PRICING (Editable Rates in Real Time) */}
            {activeTab === 'pricing' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-base text-slate-900">Services & Rate Card</h3>
                    <p className="text-xs text-slate-400">Inline editable: modifications update customer checkout prices immediately across all tabs</p>
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">Standard Print Rates</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                      { key: 'bwPerA4Page', label: 'B&W A4 (per page)', val: pricing.bwPerA4Page },
                      { key: 'colorPerA4Page', label: 'Colour A4 (per page)', val: pricing.colorPerA4Page },
                      { key: 'bwPerA3Page', label: 'B&W A3 (per page)', val: pricing.bwPerA3Page },
                      { key: 'colorPerA3Page', label: 'Colour A3 (per page)', val: pricing.colorPerA3Page }
                    ].map((item) => (
                      <div key={item.key} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-[11px] text-slate-500 font-medium block">{item.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-black text-slate-900 font-mono">₹{item.val}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const newRate = prompt(`Enter new rate for ${item.label}:`, item.val);
                              if (newRate !== null && !isNaN(Number(newRate))) {
                                updatePriceToken(item.key, Number(newRate));
                              }
                            }}
                            className="text-xs text-brand hover:underline font-bold"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 5: CUSTOMER DIRECTORY */}
            {activeTab === 'customers' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-base text-slate-900">Customer Directory</h3>
                    <p className="text-xs text-slate-400">Regular walk-in & online corporate accounts at {clientConfig.name}</p>
                  </div>
                </div>

                <div className="md:hidden space-y-2">
                  {customers.map((c) => (
                    <div key={c.id} className="p-3.5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 truncate">{c.name}</p>
                        <p className="text-[11px] text-slate-500 font-mono">{c.phone}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-600 text-[10px]">{c.category}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono font-bold text-brand-d text-sm">₹{c.totalSpent}</p>
                        <p className="text-[10px] text-slate-400">{c.ordersCount} orders</p>
                        <p className="text-[10px] text-slate-400">{c.lastVisit}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="hidden md:block bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                      <tr>
                        <th className="p-3.5">Customer Name</th>
                        <th className="p-3.5">Phone Number</th>
                        <th className="p-3.5">Category</th>
                        <th className="p-3.5 text-center">Orders</th>
                        <th className="p-3.5 text-right">Total Spent</th>
                        <th className="p-3.5 text-right">Last Visit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50/80">
                          <td className="p-3.5 font-bold text-slate-900">{c.name}</td>
                          <td className="p-3.5 font-mono text-slate-600">{c.phone}</td>
                          <td className="p-3.5">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-600 text-[10px]">
                              {c.category}
                            </span>
                          </td>
                          <td className="p-3.5 text-center font-bold text-slate-800">{c.ordersCount}</td>
                          <td className="p-3.5 text-right font-mono font-bold text-brand-d">₹{c.totalSpent}</td>
                          <td className="p-3.5 text-right text-slate-400 text-[11px]">{c.lastVisit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VIEW 6: REPORTS & REVENUE */}
            {activeTab === 'reports' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-base text-slate-900">Analytics & Financial Reports</h3>
                    <p className="text-xs text-slate-400">Audited daily turnover and paper consumption statistics</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => alert('Demo simulated export: Report downloaded as CSV.')}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
                  >
                    Export Report (CSV)
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-2">
                    <span className="text-xs text-slate-400 font-bold uppercase">Estimated Monthly Run-Rate</span>
                    <div className="text-3xl font-black text-brand-d font-mono">₹85,290</div>
                    <p className="text-[11px] text-emerald-600 font-semibold">+14.2% growth this semester</p>
                  </div>
                  <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-2">
                    <span className="text-xs text-slate-400 font-bold uppercase">Total Reams Used</span>
                    <div className="text-3xl font-black text-slate-900 font-mono">52 Reams</div>
                    <p className="text-[11px] text-slate-400">26,000 sheets printed this month</p>
                  </div>
                  <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-2">
                    <span className="text-xs text-slate-400 font-bold uppercase">Online vs Counter Split</span>
                    <div className="text-3xl font-black text-slate-900 font-mono">72% Online</div>
                    <p className="text-[11px] text-slate-400">Reduces counter congestion by 65%</p>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 7: SETTINGS & RESET */}
            {activeTab === 'settings' && (
              <div className="space-y-5 max-w-xl">
                <div>
                  <h3 className="font-black text-base text-slate-900">Desk Operations & Settings</h3>
                  <p className="text-xs text-slate-400">Configure counter behavior, automated dispatch and demo reset</p>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4 text-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                      <div className="font-bold text-slate-900">Auto-Print Incoming Orders</div>
                      <p className="text-slate-400 text-[11px]">When enabled, orders placed by customers automatically progress to printing</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAutoPrintEnabled(!autoPrintEnabled)}
                      className={`xf-tog ${autoPrintEnabled ? 'on' : ''}`}
                    >
                      <i />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                      <div className="font-bold text-slate-900">Cross-Tab Soundless Notifier</div>
                      <p className="text-slate-400 text-[11px]">Subtle screen flash when customer submits print ticket</p>
                    </div>
                    <span className="text-emerald-600 font-bold">Enabled</span>
                  </div>

                  <div className="pt-2 space-y-2">
                    <span className="font-bold text-slate-700 block">Reset Demo State</span>
                    <p className="text-slate-400 text-[11px]">
                      Restores all orders, printer fleets, and pricing tables back to original seed defaults.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Reset all demo data to initial state?')) {
                          resetDemoData();
                          alert('Demo reset successfully.');
                        }
                      }}
                      className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 font-bold hover:bg-red-50 flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Demo to Seed Defaults</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* ===== Mobile bottom tab bar ===== */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-xl border-t border-slate-200 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 text-[10px] font-semibold">
          {[
            { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
            { id: 'orders', label: 'Orders', icon: ListOrdered, badge: activeCount },
            { id: 'printers', label: 'Printers', icon: Printer },
            { id: 'pricing', label: 'Pricing', icon: Tag },
            { id: '__more', label: 'More', icon: MoreHorizontal }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = item.id === '__more' ? ['customers', 'reports', 'settings'].includes(activeTab) : activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => (item.id === '__more' ? setMoreOpen(true) : selectTab(item.id))}
                className={`relative py-2 flex flex-col items-center gap-0.5 ${isActive ? 'text-brand' : 'text-slate-500'}`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="absolute top-1 left-1/2 ml-2 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">{item.badge}</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>

      {/* ===== Mobile "More" sheet ===== */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setMoreOpen(false)}>
          <div className="w-full bg-white rounded-t-3xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-1" onClick={(e) => e.stopPropagation()}>
            <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-3" />
            {[
              { id: 'customers', label: 'Customer Directory', icon: Users },
              { id: 'reports', label: 'Reports & Revenue', icon: BarChart3 },
              { id: 'settings', label: 'Desk Settings', icon: Settings }
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button key={m.id} type="button" onClick={() => { selectTab(m.id); setMoreOpen(false); }}
                  className="w-full flex items-center justify-between px-3 py-3.5 rounded-2xl hover:bg-slate-100 text-sm font-semibold text-slate-800">
                  <span className="flex items-center gap-3"><Icon className="w-5 h-5 text-slate-500" />{m.label}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              );
            })}
            <Link to="/customer" target="_blank" className="w-full flex items-center justify-between px-3 py-3.5 rounded-2xl hover:bg-slate-100 text-sm font-semibold text-brand">
              <span className="flex items-center gap-3"><ArrowUpRight className="w-5 h-5" />Open Customer Screen</span>
            </Link>
            <button type="button" onClick={() => { setMoreOpen(false); handleLogout(); }}
              className="w-full flex items-center gap-3 px-3 py-3.5 rounded-2xl hover:bg-red-50 text-sm font-semibold text-red-600">
              <LogOut className="w-5 h-5" />Sign out
            </button>
          </div>
        </div>
      )}

      {/* ===== Mobile order detail sheet ===== */}
      {mobileDetailOpen && selectedOrder && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/40 flex items-end" onClick={() => setMobileDetailOpen(false)}>
          <div className="w-full max-h-[85dvh] overflow-y-auto bg-white rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto" />
            {renderOrderDetail()}
            <button type="button" onClick={() => setMobileDetailOpen(false)} className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
