import React, { useState } from 'react';
import { 
  Users, 
  Utensils, 
  Receipt, 
  Bell, 
  CheckCircle2, 
  Clock, 
  Droplets, 
  Flame, 
  Sparkles,
  Check,
  CreditCard,
  Plus,
  ArrowRight,
  X,
  RefreshCw,
  LogOut
} from 'lucide-react';
import { useDemo } from './DemoContext.js';
import { ThemeToggle } from '../../components/ThemeToggle.js';

export const DemoWaiterView: React.FC = () => {
  const { 
    tables, 
    serviceRequests, 
    demoOrder, 
    workflowStage, 
    markOrderServed, 
    resolveServiceRequest, 
    serveWater
  } = useDemo();

  const [activeTab, setActiveTab] = useState<'tables' | 'serve' | 'orders' | 'requests'>('tables');
  const [selectedTable, setSelectedTable] = useState<any | null>(null);

  const readyOrders = demoOrder && (workflowStage === 'waiter_serving' || demoOrder.status === 'ready') ? [demoOrder] : [];
  const pendingRequests = serviceRequests.filter((r) => r.status === 'pending');
  const activeOrdersCount = demoOrder && workflowStage !== 'order_completed' ? 1 : 0;

  const handleServe = (orderId: string) => {
    markOrderServed(orderId);
  };

  return (
    <div className="w-full h-full min-h-[580px] bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col justify-between p-3 sm:p-5 overflow-y-auto select-none">
      {/* Top Header - EXACT style from WaiterFloor.tsx */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 p-2.5 sm:p-3 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-sm shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-rose-600/10 border border-rose-500/20 text-rose-500 flex items-center justify-center font-bold shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold leading-tight text-slate-900 dark:text-white flex items-center gap-2 truncate">
              Royal Spice Bistro Floor Control
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Floor Captain: Rohan Verma (Floor Captain)
            </p>
          </div>
        </div>

        {/* 4 Tabs - EXACT style from WaiterFloor.tsx */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="grid grid-cols-4 sm:flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            {/* Dining Tables */}
            <button
              onClick={() => setActiveTab('tables')}
              className={`relative flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'tables'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>Dining Tables</span>
              <span className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold leading-[18px] text-center ${
                activeTab === 'tables' ? 'bg-white/25 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {tables.length}
              </span>
            </button>

            {/* Serve Order */}
            <button
              onClick={() => setActiveTab('serve')}
              className={`relative flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'serve'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>Serve Order</span>
              <span className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold leading-[18px] text-center ${
                readyOrders.length > 0 ? 'bg-amber-500 text-white animate-pulse' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {readyOrders.length}
              </span>
            </button>

            {/* Active Orders */}
            <button
              onClick={() => setActiveTab('orders')}
              className={`relative flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'orders'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>Orders</span>
              <span className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold leading-[18px] text-center ${
                activeOrdersCount > 0 ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {activeOrdersCount}
              </span>
            </button>

            {/* Service Requests */}
            <button
              onClick={() => setActiveTab('requests')}
              className={`relative flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'requests'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>Requests</span>
              <span className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold leading-[18px] text-center ${
                pendingRequests.length > 0 ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {pendingRequests.length}
              </span>
            </button>
          </div>

          {/* Bright/Dark Mode Toggle from ThemeToggle.tsx */}
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 py-4">
        {/* TAB 1: Floor Map - EXACT SVG wooden tables from FloorMap.tsx & Royal_Spice_Bistro_2.html */}
        {activeTab === 'tables' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Interactive Floor Plan • Tap any table to inspect guest bill &amp; status</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-[11px]">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Free
                </span>
                <span className="flex items-center gap-1.5 text-[11px]">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Dining
                </span>
              </div>
            </div>

            {/* Tables Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
              {tables.map((table) => {
                const isTable1 = table.table_number === '1';
                const isOccupied = isTable1 && demoOrder !== null && workflowStage !== 'order_completed';
                const isReady = isTable1 && workflowStage === 'waiter_serving';

                return (
                  <div
                    key={table.id}
                    onClick={() => setSelectedTable(table)}
                    className={`relative p-3.5 rounded-3xl border text-center cursor-pointer transition-all duration-300 hover:-translate-y-1 ${
                      isOccupied
                        ? 'bg-white dark:bg-slate-900 border-rose-500/50 shadow-xl shadow-rose-950/20 ring-2 ring-rose-500/40'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-700 shadow-sm'
                    }`}
                  >
                    {/* SVG Wooden Dining Table Graphic from FloorMap.tsx */}
                    <div className="mx-auto w-24 h-24 relative flex items-center justify-center my-1">
                      <svg viewBox="32 24 176 172" className="w-full h-full drop-shadow-md" role="img" aria-label={`Table ${table.table_number}`}>
                        <defs>
                          <linearGradient id={`wood_table_${table.id}`} x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#d9b48a" />
                            <stop offset="100%" stopColor="#b98a5c" />
                          </linearGradient>
                        </defs>
                        {/* Floor glow halo */}
                        <circle cx="120" cy="110" r="75" fill={isOccupied ? '#f43f5e' : '#10b981'} opacity={isOccupied ? '0.15' : '0.06'} />
                        {/* Chairs top/bottom/sides */}
                        <rect x="106" y="32" width="28" height="12" rx="4" fill="#8b6b4a" />
                        <rect x="106" y="176" width="28" height="12" rx="4" fill="#8b6b4a" />
                        <rect x="42" y="96" width="12" height="28" rx="4" fill="#8b6b4a" />
                        <rect x="186" y="96" width="12" height="28" rx="4" fill="#8b6b4a" />
                        {/* Table Top */}
                        <circle cx="120" cy="110" r="44" fill={`url(#wood_table_${table.id})`} stroke="#7c5a3a" strokeWidth="2.5" />
                        {/* Table Inner Ring */}
                        <circle cx="120" cy="110" r="36" fill="none" stroke="#fff" strokeOpacity="0.2" strokeWidth="1" />
                        {/* Table Number Badge */}
                        <rect x="105" y="97" width="30" height="26" rx="8" fill="#0f172a" opacity="0.9" />
                        <text x="120" y="115" textAnchor="middle" fontSize="15" fontWeight="900" fill="#fff" fontFamily="ui-sans-serif, system-ui">
                          {table.table_number}
                        </text>
                      </svg>

                      {isReady && (
                        <div className="absolute top-0 right-0 w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-black text-xs shadow-lg animate-bounce">
                          🔔
                        </div>
                      )}
                    </div>

                    <div className="mt-1">
                      <h4 className="text-sm font-black text-slate-900 dark:text-white">Table {table.table_number}</h4>
                      <div className="flex items-center justify-center gap-1 mt-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            isOccupied
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {isOccupied ? 'Dining' : 'Free'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                        {isOccupied && demoOrder
                          ? `₹${demoOrder.grandTotalPaise / 100} • 1 Order`
                          : `${table.capacity} Seats`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Table Detail Drawer */}
            {selectedTable && (
              <div className="mt-4 p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl flex items-start justify-between gap-4 animate-fade-in">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-slate-900 dark:text-white">Table {selectedTable.table_number} Details</h3>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                      Capacity: {selectedTable.capacity} guests
                    </span>
                  </div>

                  {selectedTable.table_number === '1' && demoOrder ? (
                    <div className="pt-2 text-xs space-y-1 text-slate-700 dark:text-slate-300">
                      <p className="font-bold text-rose-600 dark:text-rose-400">
                        Active Order #{demoOrder.orderNumber} • Guest: {demoOrder.customerName || 'Harshvardhan'}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        Items: {demoOrder.items.map((i) => `${i.quantity}x ${i.menuItem.name}`).join(', ')}
                      </p>
                      <p className="font-mono font-bold text-slate-900 dark:text-white">
                        Total Bill: ₹{demoOrder.grandTotalPaise / 100} ({demoOrder.status.toUpperCase()})
                      </p>
                      {workflowStage === 'waiter_serving' && (
                        <button
                          onClick={() => handleServe(demoOrder.id)}
                          className="mt-2 py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
                        >
                          <Utensils className="w-3.5 h-3.5" />
                          <span>Deliver &amp; Mark Served</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                      Table is free and ready for new dining guests.
                    </p>
                  )}
                </div>

                <button
                  onClick={() => setSelectedTable(null)}
                  className="p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Serve Order (Food Ready from Kitchen) */}
        {activeTab === 'serve' && (
          <div className="space-y-4">
            {readyOrders.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-3xl bg-white/50 dark:bg-slate-900/20">
                <Utensils className="w-10 h-10 text-slate-400 mb-2" />
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">No Food Awaiting Delivery</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1">
                  When the chef clicks "Mark Food Ready to Serve" on the Kitchen KDS, the delivery pass ticket will appear here instantly.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {readyOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-5 rounded-3xl bg-amber-500/10 border-2 border-amber-500/40 shadow-xl space-y-4 animate-bounce-short"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
                          <Bell className="w-5 h-5 animate-bounce" />
                        </div>
                        <div>
                          <h3 className="text-base font-black text-slate-900 dark:text-white">Table {order.tableNumber} Food Ready!</h3>
                          <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">Pickup from Kitchen Hot Pass</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 font-black text-xs">
                        HOT &amp; READY
                      </span>
                    </div>

                    {/* Items to Deliver */}
                    <div className="p-3.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs shadow-sm">
                      {order.items.map((it) => (
                        <div key={it.id} className="flex justify-between font-medium">
                          <span>{it.quantity}x {it.menuItem.name}</span>
                          <span className="text-slate-500 font-mono">₹{it.totalPricePaise / 100}</span>
                        </div>
                      ))}
                    </div>

                    {/* Serve button */}
                    <button
                      onClick={() => handleServe(order.id)}
                      className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition-all"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Deliver to Table 1 &amp; Mark as Served</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Active Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {activeOrdersCount === 0 || !demoOrder ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-3xl bg-white/50 dark:bg-slate-900/20">
                <Receipt className="w-10 h-10 text-slate-400 mb-2" />
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">No Active Dining Orders</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1">
                  When guests place orders from Table 1 phone, running orders and total billing will show here.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Table 1</span>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">Order #{demoOrder.orderNumber}</h4>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 uppercase">
                    {demoOrder.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {demoOrder.items.map((it) => (
                    <div key={it.id} className="flex justify-between">
                      <span>{it.quantity}x {it.menuItem.name}</span>
                      <span className="font-mono font-bold">₹{it.totalPricePaise / 100}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between font-black text-sm">
                  <span>Grand Total</span>
                  <span className="font-mono text-rose-600 dark:text-rose-400">₹{demoOrder.grandTotalPaise / 100}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Guest Service Requests */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            {serviceRequests.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-3xl bg-white/50 dark:bg-slate-900/20">
                <Bell className="w-10 h-10 text-slate-400 mb-2" />
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">No Active Service Requests</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1">
                  Customer requests from Table 1 phone (Water bottle, Bill, Waiter call) will show up here for immediate staff response.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {serviceRequests.map((req) => (
                  <div
                    key={req.id}
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                      req.status === 'resolved'
                        ? 'bg-slate-100 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
                        : 'bg-white dark:bg-slate-900 border-rose-500/40 shadow-lg ring-1 ring-rose-500/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                        {req.request_type === 'water' ? (
                          <Droplets className="w-5 h-5 text-sky-500" />
                        ) : req.request_type === 'bill' ? (
                          <Receipt className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <Bell className="w-5 h-5 text-rose-500" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-900 dark:text-white">
                          Table {req.table_number}: {
                            req.request_type === 'water' ? 'Water Bottle Request' :
                            req.request_type === 'bill' ? 'Final Bill & Settlement' : 'Waiter Assistance'
                          }
                        </h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {req.notes || 'Guest requested service via digital phone menu'}
                        </p>
                      </div>
                    </div>

                    {req.status === 'pending' ? (
                      <button
                        onClick={() => resolveServiceRequest(req.id)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 shadow-md flex items-center gap-1 active:scale-95 transition-all"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Done</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-bold uppercase">
                        Resolved
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer info */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span>⚡ Synchronized in-memory with Table 1 and Kitchen</span>
        <span className="font-mono text-[11px] text-slate-400">
          Waiter Service Station Active
        </span>
      </div>
    </div>
  );
};
