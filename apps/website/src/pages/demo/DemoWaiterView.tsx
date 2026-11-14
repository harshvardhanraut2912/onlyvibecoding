import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, 
  Utensils, 
  Receipt as ReceiptIcon, 
  Bell, 
  Plus, 
  CheckCircle, 
  Clock, 
  DollarSign, 
  CreditCard,
  QrCode,
  Printer,
  X,
  Trash2,
  Droplets,
  CheckCircle2,
  Check,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { useDemo } from './DemoContext.js';
import { ThemeToggle } from '../../components/ThemeToggle.js';
import { FloorMap } from '../../components/FloorMap.js';
import { WaiterOrderModal } from '../../components/WaiterOrderModal.js';
import { ReceiptModal, ReceiptData } from '../../components/ReceiptModal.js';
import { WaterServeControls } from '../../components/WaterServeControls.js';
import { WaterBottleIcon } from '../../components/WaterBottleIcon.js';

export const DemoWaiterView: React.FC = () => {
  const { 
    tables, 
    serviceRequests, 
    demoOrder, 
    workflowStage, 
    markOrderServed, 
    resolveServiceRequest, 
    serveWater,
    addManualOrderToTable,
    settleTableBill,
    addWaterBottleToTable,
    resetTable,
    categories,
    isLoadingMenu,
    setWaiterTableOpen
  } = useDemo();

  const [activeTab, setActiveTab] = useState<'tables' | 'serve' | 'orders' | 'requests'>('tables');
  const [selectedTable, setSelectedTable] = useState<any | null>(null);

  // Tell the demo context whether a table menu is open (drives the "Mark as Served" hint)
  useEffect(() => {
    setWaiterTableOpen(!!selectedTable);
    return () => setWaiterTableOpen(false);
  }, [selectedTable, setWaiterTableOpen]);
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);

  // Manual POS Order Modal State
  const [isOrderingOpen, setIsOrderingOpen] = useState(false);

  // Settle Bill Modal State
  const [isSettlingBill, setIsSettlingBill] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi_qr' | 'card'>('cash');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Keep selectedTable in sync with demoOrder changes
  const activeOrdersCount = demoOrder && workflowStage !== 'order_completed' ? 1 : 0;
  const readyOrders = demoOrder && (workflowStage === 'waiter_serving' || demoOrder.status === 'ready') ? [demoOrder] : [];
  const pendingRequests = serviceRequests.filter((r) => r.status === 'pending');

  // Convert demoOrder to FloorMap format
  const floorOrders = useMemo(() => {
    if (!demoOrder) return [];
    return [
      {
        id: demoOrder.id,
        table_id: demoOrder.tableId,
        table_number: demoOrder.tableNumber,
        order_number: demoOrder.orderNumber,
        round_number: demoOrder.roundNumber,
        order_type: demoOrder.orderType,
        status: demoOrder.status,
        created_at: demoOrder.createdAt,
        customer_name: demoOrder.customerName,
        customer_phone_snapshot: demoOrder.phone,
        items: demoOrder.items.map((it) => ({
          name: it.menuItem.name,
          quantity: it.quantity,
          price_paise: it.unitPricePaise,
          total_price_paise: it.totalPricePaise,
          variant: it.selectedVariant?.name
        })),
        subtotal_paise: demoOrder.subtotalPaise,
        tax_paise: demoOrder.taxPaise,
        grand_total_paise: demoOrder.grandTotalPaise,
        bill_status: workflowStage === 'order_completed' || demoOrder.status === 'completed' ? 'paid' : 'unpaid'
      }
    ];
  }, [demoOrder, workflowStage]);

  // Selected table's active orders
  const currentTableOrders = useMemo(() => {
    if (!selectedTable) return [];
    return floorOrders.filter((o) => o.table_number === selectedTable.table_number);
  }, [selectedTable, floorOrders]);

  const currentTableRequests = useMemo(() => {
    if (!selectedTable) return [];
    return serviceRequests.filter((r) => r.table_number === selectedTable.table_number);
  }, [selectedTable, serviceRequests]);

  const currentBillTotalPaise = useMemo(() => {
    if (selectedTable?.table_number === '1' && demoOrder) {
      return demoOrder.grandTotalPaise;
    }
    return 0;
  }, [selectedTable, demoOrder]);

  const isCurrentTablePaid = useMemo(() => {
    if (selectedTable?.table_number === '1' && demoOrder) {
      return workflowStage === 'order_completed' || demoOrder.status === 'completed';
    }
    return false;
  }, [selectedTable, demoOrder, workflowStage]);

  const handleOpenReceiptForTable = (tableNum: string) => {
    if (tableNum === '1' && demoOrder) {
      setActiveReceipt({
        orderNumber: demoOrder.orderNumber,
        roundNumber: demoOrder.roundNumber,
        tableNumber: '1',
        orderType: 'dine_in',
        createdAt: demoOrder.createdAt,
        items: demoOrder.items.map((it) => ({
          name_snapshot: it.menuItem.name,
          quantity: it.quantity,
          total_price_paise: it.totalPricePaise,
          variant_name_snapshot: it.selectedVariant?.name
        })),
        subtotal_paise: demoOrder.subtotalPaise,
        tax_paise: demoOrder.taxPaise,
        grand_total_paise: demoOrder.grandTotalPaise,
        paymentMethod: demoOrder.paymentMethod || 'Paid (Demo UPI)',
        invoiceNumber: `INV-2026-${demoOrder.orderNumber.replace(/\D/g, '')}`
      });
    } else {
      setActiveReceipt({
        orderNumber: `Table ${tableNum}`,
        tableNumber: tableNum,
        orderType: 'dine_in',
        createdAt: new Date().toISOString(),
        items: [],
        subtotal_paise: 0,
        tax_paise: 0,
        grand_total_paise: 0,
        paymentMethod: 'Paid'
      });
    }
  };

  const handleConfirmSettleBill = () => {
    if (!selectedTable) return;
    setIsProcessingPayment(true);
    setTimeout(() => {
      const methodName = paymentMethod === 'cash' ? 'Cash' : paymentMethod === 'upi_qr' ? 'UPI QR' : 'Card';
      settleTableBill(selectedTable.table_number, methodName);
      handleOpenReceiptForTable(selectedTable.table_number);
      setIsProcessingPayment(false);
      setIsSettlingBill(false);
      setSelectedTable(null);
    }, 600);
  };

  return (
    <div className="w-full h-full min-h-[580px] bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col justify-between p-3 sm:p-5 overflow-y-auto select-none font-sans">
      {/* Top Header - EXACT style from WaiterFloor.tsx */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 p-2.5 sm:p-3 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-sm shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-rose-600/10 border border-rose-500/20 text-rose-500 flex items-center justify-center font-bold shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold leading-tight text-slate-900 dark:text-white flex items-center gap-2 truncate">
              Royal Spice Bistro Floor Control
              <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">POS</span>
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Floor Captain: Rohan Verma (Staff Console)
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
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>Serve Order</span>
              <span className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold leading-[18px] text-center ${
                readyOrders.length > 0 ? 'bg-amber-400 text-slate-950 font-black animate-pulse' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {readyOrders.length}
              </span>
              {readyOrders.length > 0 && activeTab !== 'serve' && (
                <span className="absolute top-0.5 right-0.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              )}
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
              <span>Active Orders</span>
              <span className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold leading-[18px] text-center ${
                activeTab === 'orders' ? 'bg-white/25 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {activeOrdersCount}
              </span>
            </button>

            {/* Guest Service Requests */}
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

          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Floor Body */}
      <main className="flex-1 my-4 overflow-y-auto">
        {/* TAB 1: Real-time FloorMap with 10 Tables */}
        {activeTab === 'tables' && (
          <div className="space-y-4">
            <FloorMap
              tables={tables}
              orders={floorOrders}
              requests={serviceRequests}
              selectedId={selectedTable?.id}
              onManage={(t) => setSelectedTable(t)}
              onResolve={(reqId) => resolveServiceRequest(reqId)}
              onServeWater={(reqId, pricePaise, qty) => serveWater(reqId, pricePaise, qty)}
              onServe={(orderId) => markOrderServed(orderId)}
              onSetEmpty={(t) => resetTable(t.id)}
            />
          </div>
        )}

        {/* TAB 2: Serve Order (Food Ready from Kitchen) */}
        {activeTab === 'serve' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  Ready to Serve ({readyOrders.length})
                  {readyOrders.length > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                      Hot &amp; Prepared
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Fresh dishes prepared by kitchen awaiting table delivery</p>
              </div>
            </div>

            {readyOrders.length === 0 ? (
              <div className="py-20 text-center rounded-3xl bg-white dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                <Utensils className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-500 dark:text-slate-300">All Dishes Served</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">When the kitchen marks orders 'Ready', they appear in green here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {readyOrders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-3xl p-4 sm:p-6 bg-white dark:bg-slate-900 border-2 border-emerald-500/80 dark:border-emerald-500/70 shadow-lg shadow-emerald-500/10 flex flex-col justify-between space-y-4 relative overflow-hidden transition-all"
                  >
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500"></div>

                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                        <div>
                          <div className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                            Table {o.tableNumber} • Order {o.roundNumber}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">Order #{o.orderNumber}</div>
                        </div>

                        <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-black tracking-wider uppercase flex items-center gap-2 shadow-sm">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                          Ready to Serve
                        </div>
                      </div>

                      <div className="mt-4 space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Items to Deliver:
                        </div>
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                          {o.items.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs py-1.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {item.quantity}x {item.menuItem.name}
                              </span>
                              {item.selectedVariant && (
                                <span className="text-[10px] text-slate-500 dark:text-slate-400">({item.selectedVariant.name})</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {o.notes && (
                        <div className="mt-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px]">
                          Note: {o.notes}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => markOrderServed(o.id)}
                      className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98] text-white font-black py-4 rounded-2xl text-base transition-all shadow-lg shadow-emerald-900/40 flex items-center justify-center gap-3"
                    >
                      <CheckCircle className="w-6 h-6" />
                      <span>Deliver &amp; Mark Served</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Active Orders List */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Active Floor Orders</h2>
            {floorOrders.length === 0 ? (
              <div className="py-16 text-center text-slate-400 dark:text-slate-500 text-xs bg-white dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-slate-800">
                No active orders at the moment.
              </div>
            ) : (
              <div className="space-y-3">
                {floorOrders.map((o) => (
                  <div
                    key={o.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-black text-slate-900 dark:text-white">Table {o.table_number} • Order #{o.order_number}</h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          {o.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Guest: {o.customer_name} • Total: ₹{(o.grand_total_paise / 100).toFixed(0)}
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                        {o.items.map((it) => `${it.quantity}x ${it.name}`).join(', ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenReceiptForTable(o.table_number)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs flex items-center gap-1.5 transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5 text-rose-500" />
                        Receipt
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Guest Service Requests */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Guest Service Requests</h2>
            {serviceRequests.length === 0 ? (
              <div className="py-16 text-center text-slate-400 dark:text-slate-500 text-xs bg-white dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-slate-800">
                No active service requests from guests.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {serviceRequests.map((req) => {
                  const isWater = req.request_type === 'water';
                  return (
                    <div
                      key={req.id}
                      className={`p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-950 border space-y-3 ${isWater ? 'border-sky-400/60' : 'border-amber-500/40'}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        {isWater && (
                          <div className="relative shrink-0 w-11 h-14 rounded-2xl bg-sky-50 dark:bg-sky-950/50 border-2 border-sky-500 flex items-center justify-center shadow-md shadow-sky-500/30">
                            <span className="absolute inset-0 rounded-2xl bg-sky-400 animate-ping opacity-25" />
                            <WaterBottleIcon className="relative w-7 h-10 -rotate-12" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-base font-black text-slate-900 dark:text-white">Table {req.table_number}</div>
                          <div className={`text-xs font-semibold uppercase mt-0.5 flex items-center gap-1.5 ${isWater ? 'text-sky-600 dark:text-sky-400' : 'text-amber-600 dark:text-amber-400'}`}>
                            {isWater ? 'Water bottle requested' : `${req.request_type} requested`}
                          </div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                            {new Date(req.created_at).toLocaleTimeString()}
                          </div>
                        </div>

                        {!isWater && (
                          <button
                            onClick={() => resolveServiceRequest(req.id)}
                            className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-sm font-black px-5 py-3 rounded-xl transition-all shadow-md shadow-emerald-900/20 shrink-0"
                          >
                            Done ✓
                          </button>
                        )}
                      </div>

                      {isWater && (
                        <WaterServeControls onServe={(price, qty) => serveWater(req.id, price, qty)} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Selected Table Drawer - EXACT same drawer layout & features as WaiterFloor.tsx */}
      {selectedTable && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl flex flex-col justify-between z-50 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Table {selectedTable.table_number}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Capacity: {selectedTable.capacity} Guests</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTable(null)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-all shrink-0 active:scale-95"
                aria-label="Close Table Details"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Orders & Progress */}
            {currentTableOrders.length > 0 ? (
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Active Session Dishes ({demoOrder?.items.length || 0})
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1 text-xs">
                  {demoOrder?.items.map((it) => (
                    <div key={it.id} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/80">
                      <span className="text-slate-700 dark:text-slate-300">
                        {it.quantity}x {it.menuItem.name} {it.selectedVariant ? `(${it.selectedVariant.name})` : ''}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        ₹{(it.totalPricePaise / 100).toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{((demoOrder?.subtotalPaise || 0) / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST Tax (5%)</span>
                    <span>₹{((demoOrder?.taxPaise || 0) / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span>Total Bill</span>
                    <span>₹{((currentBillTotalPaise) / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base text-slate-900 dark:text-white">
                    <span>Status</span>
                    <span className={isCurrentTablePaid ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}>
                      {isCurrentTablePaid ? 'PAID IN FULL' : 'UNPAID'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 text-xs space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto mb-2">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-sm">Table {selectedTable.table_number} is Empty</div>
                <p className="text-slate-400 dark:text-slate-500 text-[11px]">This table is unoccupied and ready for new dining guests.</p>
              </div>
            )}
          </div>

          {/* Drawer Actions */}
          <div className="space-y-3 pt-6 border-t border-slate-200 dark:border-slate-800">
            {/* 1. Add Items (Manual POS Order) */}
            <button
              onClick={() => setIsOrderingOpen(true)}
              className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 active:scale-98 transition-all"
            >
              <Plus className="w-4 h-4 text-rose-500" />
              Add Items (Manual Order)
            </button>

            {/* Deliver & Mark Served (shown when the kitchen has marked the food ready) */}
            {selectedTable.table_number === '1' && demoOrder && (workflowStage === 'waiter_serving' || demoOrder.status === 'ready') && (
              <button
                onClick={() => {
                  markOrderServed(demoOrder.id);
                  setSelectedTable(null);
                }}
                className="w-full bg-sky-600 hover:bg-sky-500 text-white font-black py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-900/30 active:scale-98 transition-all"
              >
                <CheckCircle className="w-4 h-4" />
                Deliver &amp; Mark Served
              </button>
            )}

            {/* 2. View Bill / Receipt */}
            {currentTableOrders.length > 0 && (
              <button
                onClick={() => handleOpenReceiptForTable(selectedTable.table_number)}
                className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 active:scale-98 transition-all"
              >
                <Printer className="w-4 h-4 text-sky-500" />
                View &amp; Print Bill Receipt
              </button>
            )}

            {/* 3. Collect Unpaid & Settle Bill */}
            {currentTableOrders.length > 0 && !isCurrentTablePaid && (
              <button
                onClick={() => setIsSettlingBill(true)}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 active:scale-98 transition-all"
              >
                <DollarSign className="w-4 h-4" />
                Collect Unpaid ₹{(currentBillTotalPaise / 100).toFixed(2)} &amp; Mark 'Paid'
              </button>
            )}

            {/* 4. Set Table as Empty */}
            {(selectedTable.status === 'occupied' || currentTableOrders.length > 0) && (
              <button
                onClick={() => {
                  resetTable(selectedTable.id);
                  setSelectedTable(null);
                }}
                className="w-full bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors active:scale-98"
              >
                <Trash2 className="w-4 h-4 text-rose-500" />
                Set Table as Empty (Clear &amp; Close Session)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Manual Waiter POS Order Modal - EXACT production WaiterOrderModal */}
      <WaiterOrderModal
        isOpen={isOrderingOpen}
        onClose={() => setIsOrderingOpen(false)}
        tableId={selectedTable?.id || 'demo-t1'}
        tableLabel={selectedTable?.table_number || '1'}
        sessionId={selectedTable?.active_session_id || null}
        categories={categories}
        isMenuLoading={isLoadingMenu}
        onReloadMenu={() => {}}
        runningTotalPaise={currentBillTotalPaise || null}
        onPlaced={() => {
          setIsOrderingOpen(false);
        }}
        onSubmitOverride={async (lines, notes, phone, waterLines) => {
          addManualOrderToTable(
            selectedTable?.table_number || '1',
            lines.map((l) => ({
              menuItem: l.menuItem,
              variant: l.variant,
              modifiers: l.modifiers,
              quantity: l.quantity
            })),
            notes
          );
          for (const w of waterLines) {
            addWaterBottleToTable(selectedTable?.table_number || '1', w.price, w.qty);
          }
          return { success: true };
        }}
      />

      {/* Settle Bill Modal */}
      {isSettlingBill && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-fade-in">
          <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-6 shadow-2xl">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Table {selectedTable?.table_number} Bill Settlement
              </h3>
              <button
                type="button"
                onClick={() => setIsSettlingBill(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-all shrink-0 -mr-1 -mt-1 active:scale-90"
                aria-label="Cancel Bill Settlement"
                title="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-4 space-y-0.5">
              <div>Total Bill: ₹{(currentBillTotalPaise / 100).toFixed(2)}</div>
              <div className="font-bold text-rose-500 dark:text-rose-400 text-sm">Amount to Settle: ₹{(currentBillTotalPaise / 100).toFixed(2)}</div>
            </div>

            <div className="space-y-2 mb-6">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all ${
                    paymentMethod === 'cash'
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <DollarSign className="w-4 h-4" />
                  Cash
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi_qr')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all ${
                    paymentMethod === 'upi_qr'
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  UPI QR
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all ${
                    paymentMethod === 'card'
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  Card
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleConfirmSettleBill}
                disabled={isProcessingPayment}
                className="w-full bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-bold py-3.5 rounded-2xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 disabled:opacity-50"
              >
                {isProcessingPayment ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Recording Settlement...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Confirm Payment &amp; Print Slip
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsSettlingBill(false)}
                className="w-full py-2.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Production Receipt Modal */}
      <ReceiptModal
        isOpen={Boolean(activeReceipt)}
        onClose={() => setActiveReceipt(null)}
        receipt={activeReceipt}
      />
    </div>
  );
};
