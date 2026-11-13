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
  Plus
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
    serveWater,
    announceSpeech 
  } = useDemo();

  const [waiterTab, setWaiterTab] = useState<'tables' | 'deliveries' | 'requests'>('tables');

  const readyOrders = demoOrder && (workflowStage === 'waiter_serving' || demoOrder.status === 'ready') ? [demoOrder] : [];
  const pendingRequests = serviceRequests.filter((r) => r.status === 'pending');

  const handleServe = (orderId: string) => {
    markOrderServed(orderId);
    announceSpeech('Order has been served to Table 1. Bon appétit!');
  };

  return (
    <div className="w-full h-full min-h-[580px] bg-slate-950 text-slate-100 flex flex-col justify-between p-4 sm:p-6 overflow-y-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center font-black">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-white">Waiter Floor Operations</h2>
              <span className="px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[10px] font-bold">
                Floor POS
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Staff Console • Table Management &amp; Food Delivery
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
          <button
            onClick={() => setWaiterTab('tables')}
            className={`px-3 py-1 rounded-lg font-bold transition-all ${
              waiterTab === 'tables' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Dining Tables ({tables.length})
          </button>

          <button
            onClick={() => setWaiterTab('deliveries')}
            className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              waiterTab === 'deliveries' ? 'bg-amber-500/20 text-amber-400 shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Deliveries
            {readyOrders.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            )}
          </button>

          <button
            onClick={() => setWaiterTab('requests')}
            className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              waiterTab === 'requests' ? 'bg-rose-500/20 text-rose-400 shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Requests ({pendingRequests.length})
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 py-6">
        {/* TAB 1: Floor Tables Grid */}
        {waiterTab === 'tables' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Real-time Table Status (Table 1 is the active customer demo)</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-[11px]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> Available
                </span>
                <span className="flex items-center gap-1 text-[11px]">
                  <span className="w-2 h-2 rounded-full bg-rose-500" /> Occupied
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {tables.map((table) => {
                const isTable1 = table.table_number === '1';
                const isOccupied = isTable1 && demoOrder !== null && workflowStage !== 'order_completed';

                return (
                  <div
                    key={table.id}
                    className={`p-4 rounded-3xl border transition-all duration-300 ${
                      isOccupied
                        ? 'bg-rose-950/20 border-rose-500/40 shadow-xl shadow-rose-950/30'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-black text-white">Table {table.table_number}</h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              isOccupied
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}
                          >
                            {isOccupied ? 'Occupied' : 'Available'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">Capacity: {table.capacity} Guests</p>
                      </div>

                      <div className="w-8 h-8 rounded-xl bg-slate-800/80 flex items-center justify-center text-slate-400 text-xs font-bold">
                        🪑 {table.capacity}
                      </div>
                    </div>

                    {isOccupied && demoOrder ? (
                      <div className="mt-4 pt-3 border-t border-rose-500/20 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Guest</span>
                          <span className="font-bold text-white">{demoOrder.customerName || 'Harshvardhan'}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Current Bill</span>
                          <span className="font-mono font-bold text-rose-400">
                            ₹{demoOrder.grandTotalPaise / 100}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Status</span>
                          <span className="font-bold text-amber-400 uppercase text-[10px] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {workflowStage === 'waiter_serving' ? 'Food Ready to Serve' : 'Kitchen Cooking'}
                          </span>
                        </div>

                        {workflowStage === 'waiter_serving' && (
                          <button
                            onClick={() => handleServe(demoOrder.id)}
                            className="w-full mt-2 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition-all"
                          >
                            <Utensils className="w-3.5 h-3.5" />
                            <span>Deliver &amp; Mark Served</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="mt-4 pt-3 border-t border-slate-800/60 text-xs text-slate-500 flex items-center justify-between">
                        <span>Ready for guests</span>
                        <span className="text-slate-400 font-mono text-[11px]">QR Ready</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: Active Deliveries (Food Ready from Kitchen) */}
        {waiterTab === 'deliveries' && (
          <div className="space-y-4">
            {readyOrders.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-800 rounded-3xl">
                <Utensils className="w-10 h-10 text-slate-600 mb-2" />
                <h3 className="text-sm font-bold text-slate-300">No Orders Awaiting Delivery</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1">
                  When the chef clicks "Mark Food Ready to Serve" on the Kitchen KDS, the delivery ticket will immediately alert the waiter here.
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
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black">
                          <Bell className="w-5 h-5 animate-bounce" />
                        </div>
                        <div>
                          <h3 className="text-base font-black text-white">Table {order.tableNumber} Food Ready!</h3>
                          <p className="text-xs text-amber-400 font-medium">Pickup from Kitchen Pass Station</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 font-black text-xs">
                        HOT &amp; READY
                      </span>
                    </div>

                    {/* Items to Deliver */}
                    <div className="p-3 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-1.5 text-xs">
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
                  Customer requests from the phone (e.g. "Water Bottle" or "Call Waiter") will show up here for immediate staff response.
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
                        : 'bg-slate-900 border-rose-500/30 shadow-lg'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-rose-400">
                        {req.request_type === 'water' ? <Droplets className="w-4 h-4 text-sky-400" /> : <Bell className="w-4 h-4 text-rose-400" />}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">
                          Table {req.table_number}: {req.request_type === 'water' ? 'Water Bottle Request' : 'Waiter Assistance'}
                        </h4>
                        <p className="text-[10px] text-slate-400">
                          {req.notes || 'Guest requested service via digital phone menu'}
                        </p>
                      </div>
                    </div>

                    {req.status === 'pending' ? (
                      <button
                        onClick={() => resolveServiceRequest(req.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 shadow-sm"
                      >
                        ✓ Mark Done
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
      <div className="pt-4 border-t border-slate-800 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span>⚡ Synchronized with Table 1 and Kitchen</span>
        <span className="font-mono text-[11px] text-slate-400">
          Waiter Service Station Active
        </span>
      </div>
    </div>
  );
};
