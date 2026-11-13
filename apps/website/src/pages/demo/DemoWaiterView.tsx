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
  X
} from 'lucide-react';
import { useDemo } from './DemoContext.js';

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

  const [waiterTab, setWaiterTab] = useState<'tables' | 'deliveries' | 'requests'>('tables');
  const [selectedTable, setSelectedTable] = useState<any | null>(null);

  const readyOrders = demoOrder && (workflowStage === 'waiter_serving' || demoOrder.status === 'ready') ? [demoOrder] : [];
  const pendingRequests = serviceRequests.filter((r) => r.status === 'pending');

  const handleServe = (orderId: string) => {
    markOrderServed(orderId);
  };

  return (
    <div className="w-full h-full min-h-[580px] bg-slate-950 text-slate-100 flex flex-col justify-between p-4 sm:p-6 overflow-y-auto select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center font-black">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-white">Royal Spice Bistro Floor Control</h2>
              <span className="px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[10px] font-bold">
                Floor Captain: Rohan
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Live Tables • Food Delivery Pass • Guest Service Calls
            </p>
          </div>
        </div>

        {/* Tab Switcher matching WaiterFloor.tsx */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
          <button
            onClick={() => setWaiterTab('tables')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              waiterTab === 'tables' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Dining Tables ({tables.length})
          </button>

          <button
            onClick={() => setWaiterTab('deliveries')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              waiterTab === 'deliveries' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Serve Order
            {readyOrders.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
          </button>

          <button
            onClick={() => setWaiterTab('requests')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              waiterTab === 'requests' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Service Requests ({pendingRequests.length})
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 py-4">
        {/* TAB 1: Floor Tables Grid (Matching Royal_Spice_Bistro_2.html SVG Table representations) */}
        {waiterTab === 'tables' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Interactive Restaurant Floor Map (Table 1 is guest live session)</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-[11px]">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Available (Free)
                </span>
                <span className="flex items-center gap-1.5 text-[11px]">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Occupied (Dining)
                </span>
              </div>
            </div>

            {/* Tables Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
              {tables.map((table, idx) => {
                const isTable1 = table.table_number === '1';
                const isOccupied = isTable1 && demoOrder !== null && workflowStage !== 'order_completed';
                const isReady = isTable1 && workflowStage === 'waiter_serving';

                return (
                  <div
                    key={table.id}
                    onClick={() => setSelectedTable(table)}
                    className={`relative p-4 rounded-3xl border text-center cursor-pointer transition-all duration-300 hover:-translate-y-1 ${
                      isOccupied
                        ? 'bg-gradient-to-b from-rose-950/40 to-slate-900 border-rose-500/50 shadow-xl shadow-rose-950/40 ring-1 ring-rose-500/30'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                    }`}
                  >
                    {/* SVG Wooden Dining Table Graphic from FloorMap.tsx */}
                    <div className="mx-auto w-24 h-24 relative flex items-center justify-center my-1">
                      <svg viewBox="32 24 176 172" className="w-full h-full drop-shadow-md" role="img" aria-label={`Table ${table.table_number}`}>
                        <defs>
                          <linearGradient id={`wood_${table.id}`} x1="0" y1="0" x2="1" y2="1">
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
                        <circle cx="120" cy="110" r="44" fill={`url(#wood_${table.id})`} stroke="#7c5a3a" strokeWidth="2.5" />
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
                      <h4 className="text-sm font-black text-white">Table {table.table_number}</h4>
                      <div className="flex items-center justify-center gap-1 mt-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            isOccupied
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}
                        >
                          {isOccupied ? 'Occupied' : 'Free'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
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
              <div className="mt-4 p-4 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl flex items-start justify-between gap-4 animate-fade-in">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-white">Table {selectedTable.table_number} Details</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      Capacity: {selectedTable.capacity} guests
                    </span>
                  </div>

                  {selectedTable.table_number === '1' && demoOrder ? (
                    <div className="pt-2 text-xs space-y-1 text-slate-300">
                      <p className="font-bold text-rose-400">
                        Active Order #{demoOrder.orderNumber} • Guest: {demoOrder.customerName || 'Harshvardhan'}
                      </p>
                      <p className="text-slate-400">
                        Items: {demoOrder.items.map((i) => `${i.quantity}x ${i.menuItem.name}`).join(', ')}
                      </p>
                      <p className="font-mono font-bold text-white">
                        Total Bill: ₹{demoOrder.grandTotalPaise / 100} ({demoOrder.status.toUpperCase()})
                      </p>
                      {workflowStage === 'waiter_serving' && (
                        <button
                          onClick={() => handleServe(demoOrder.id)}
                          className="mt-2 py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                        >
                          <Utensils className="w-3.5 h-3.5" />
                          <span>Deliver &amp; Mark Served</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 pt-1">
                      Table is ready for new walk-in dining guests.
                    </p>
                  )}
                </div>

                <button
                  onClick={() => setSelectedTable(null)}
                  className="p-1 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Active Deliveries (Food Ready from Kitchen) */}
        {waiterTab === 'deliveries' && (
          <div className="space-y-4">
            {readyOrders.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-800 rounded-3xl">
                <Utensils className="w-10 h-10 text-slate-600 mb-2" />
                <h3 className="text-sm font-bold text-slate-300">No Food Awaiting Delivery</h3>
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
                          <h3 className="text-base font-black text-white">Table {order.tableNumber} Food Ready!</h3>
                          <p className="text-xs text-amber-400 font-medium">Pickup from Kitchen Hot Pass</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 font-black text-xs">
                        HOT &amp; READY
                      </span>
                    </div>

                    {/* Items to Deliver */}
                    <div className="p-3.5 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-1.5 text-xs">
                      {order.items.map((it) => (
                        <div key={it.id} className="flex justify-between font-medium">
                          <span>{it.quantity}x {it.menuItem.name}</span>
                          <span className="text-slate-400 font-mono">₹{it.totalPricePaise / 100}</span>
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

        {/* TAB 3: Guest Service Requests */}
        {waiterTab === 'requests' && (
          <div className="space-y-4">
            {serviceRequests.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-800 rounded-3xl">
                <Bell className="w-10 h-10 text-slate-600 mb-2" />
                <h3 className="text-sm font-bold text-slate-300">No Active Service Requests</h3>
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
                        ? 'bg-slate-900/40 border-slate-800 opacity-60'
                        : 'bg-slate-900 border-rose-500/40 shadow-lg ring-1 ring-rose-500/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center">
                        {req.request_type === 'water' ? (
                          <Droplets className="w-5 h-5 text-sky-400" />
                        ) : req.request_type === 'bill' ? (
                          <Receipt className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Bell className="w-5 h-5 text-rose-400" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-white">
                          Table {req.table_number}: {
                            req.request_type === 'water' ? 'Water Bottle Request' :
                            req.request_type === 'bill' ? 'Final Bill & Settlement' : 'Waiter Assistance'
                          }
                        </h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {req.notes || 'Guest requested service via digital phone menu'}
                        </p>
                      </div>
                    </div>

                    {req.status === 'pending' ? (
                      <button
                        onClick={() => resolveServiceRequest(req.id)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 shadow-md flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Done</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-bold uppercase">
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
      <div className="pt-3 border-t border-slate-800 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span>⚡ Synchronized with Table 1 and Kitchen</span>
        <span className="font-mono text-[11px] text-slate-400">
          Waiter Service Station Active
        </span>
      </div>
    </div>
  );
};
