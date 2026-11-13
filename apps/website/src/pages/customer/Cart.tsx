import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  Utensils, 
  ShoppingBag,
  AlertCircle,
  QrCode,
  CheckCircle2
} from 'lucide-react';
import { useCart } from '../../context/CartContext.js';
import { useTenant } from '../../context/TenantContext.js';
import { publicApi } from '../../services/api.js';

export const CustomerCart: React.FC = () => {
  const navigate = useNavigate();
  const { restaurant, settings } = useTenant();
  const {
    items,
    orderType,
    setOrderType,
    tableContext,
    setTableContext,
    subtotalPaise,
    taxPaise,
    packagingChargePaise,
    grandTotalPaise,
    updateQuantity,
    clearCart
  } = useCart();

  const [tableError, setTableError] = useState<string | null>(null);

  // Sync tableId automatically via QR token lookup if tableNumber came from QR without tableId
  useEffect(() => {
    if (tableContext.tableNumber && !tableContext.tableId) {
      publicApi.resolveQr(tableContext.tableNumber, undefined, true)
        .then((res) => {
          if (res?.table?.id) {
            setTableContext({
              tableId: res.table.id,
              tableNumber: res.table.table_number,
              sessionId: res.session?.id || tableContext.sessionId || null
            });
          }
        })
        .catch((err) => {
          console.debug('QR table sync skipped:', err);
        });
    }
  }, [tableContext.tableNumber, tableContext.tableId]);

  const handleProceedToCheckout = async () => {
    if (orderType === 'dine_in' && !tableContext.tableId) {
      setTableError('Please scan your dining table QR code to automatically link your table before proceeding.');
      const el = document.getElementById('table-pass-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // Bind a session only now that the customer is actually proceeding to order.
    // (Table occupancy is still decided purely by placed orders on the server.)
    if (orderType === 'dine_in' && tableContext.tableNumber && !tableContext.sessionId) {
      try {
        const res = await publicApi.resolveQr(tableContext.tableNumber);
        if (res?.session?.id && res?.table?.id === tableContext.tableId) {
          setTableContext({
            tableId: res.table.id,
            tableNumber: res.table.table_number,
            sessionId: res.session.id
          });
        }
      } catch (err) {
        console.debug('Session bind skipped:', err);
      }
    }
    navigate('/u/customer/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 text-center">
        <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mb-4">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Your cart is empty</h2>
        <p className="text-xs text-slate-500 mb-6">Explore our menu and add your favorite dishes</p>
        <button
          onClick={() => navigate('/u/customer/menu')}
          className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all"
          style={{ backgroundColor: restaurant?.primary_color || undefined }}
        >
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-32">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            onClick={() => navigate('/u/customer/menu')}
            className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Menu
          </button>
          <h1 className="font-bold text-sm">Your Order Summary</h1>
          <button
            onClick={clearCart}
            className="text-rose-600 dark:text-rose-400 text-xs font-semibold"
          >
            Clear
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6 space-y-6">
        {/* Dining Mode Selector */}
        <div className="bg-slate-200/60 dark:bg-slate-800/60 p-1 rounded-2xl flex text-xs font-bold">
          <button
            onClick={() => setOrderType('dine_in')}
            className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
              orderType === 'dine_in'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Dine-In {tableContext.tableNumber ? `(Table ${tableContext.tableNumber})` : ''}</span>
          </button>
          <button
            onClick={() => setOrderType('takeaway')}
            className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
              orderType === 'takeaway'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Takeaway</span>
          </button>
        </div>

        {/* QR-LOCKED TABLE PASS (For Dine-In Orders — Auto-selected by QR only) */}
        {orderType === 'dine_in' && (
          <div id="table-pass-section" className="space-y-3">
            {tableError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2 animate-bounce-short">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{tableError}</span>
              </div>
            )}

            {tableContext.tableNumber ? (
              <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-900/40 shadow-sm">
                {/* soft rose accent strip */}
                <div
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-300 via-rose-500 to-rose-300"
                  style={restaurant?.primary_color ? { background: restaurant.primary_color } : undefined}
                />
                <div className="flex items-center gap-4 px-5 py-4 pt-5 bg-gradient-to-br from-rose-50/80 to-white dark:from-rose-950/20 dark:to-slate-900">
                  <div
                    className="w-14 h-14 rounded-2xl bg-rose-600 text-white flex flex-col items-center justify-center shrink-0 shadow-sm shadow-rose-600/20"
                    style={restaurant?.primary_color ? { backgroundColor: restaurant.primary_color } : undefined}
                  >
                    <span className="text-[8px] font-bold uppercase tracking-[0.18em] text-white/80 leading-none">Table</span>
                    <span className="text-xl font-black leading-tight mt-0.5">
                      {String(tableContext.tableNumber).replace(/^T-0?/i, '') || tableContext.tableNumber}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      Seated at Table {String(tableContext.tableNumber).replace(/^T-0?/i, '') || tableContext.tableNumber}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Verified from your table QR
                    </p>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{tableContext.tableId ? 'Ready' : 'Syncing'}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-900/60 ring-2 ring-rose-500/15 rounded-3xl p-5 flex items-start gap-3.5 shadow-sm">
                <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                    Scan Table QR Required
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Your table is assigned automatically via QR scan. Please scan the QR code on your dining table, or switch to <span className="font-bold text-slate-700 dark:text-slate-200">Takeaway</span> above.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Cart Line Items */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((item) => (
            <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${
                    item.menuItem.dietary_type === 'veg' ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}></span>
                  <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                    {item.menuItem.name}
                  </div>
                </div>

                {item.selectedVariant && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Portion: {item.selectedVariant.name}
                  </div>
                )}

                {item.selectedModifiers.length > 0 && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Modifiers: {item.selectedModifiers.map((m) => m.name).join(', ')}
                  </div>
                )}

                <div className="text-xs font-bold text-slate-900 dark:text-white pt-1">
                  ₹{(item.totalPricePaise / 100).toFixed(0)}
                </div>
              </div>

              {/* Quantity Changer */}
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-1 shrink-0">
                <button
                  onClick={() => updateQuantity(item.id, -1)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  {item.quantity === 1 ? <Trash2 className="w-3.5 h-3.5 text-rose-500" /> : <Minus className="w-3.5 h-3.5" />}
                </button>
                <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, 1)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Bill Breakdown Box */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-3 text-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Bill Breakdown</div>
          
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Item Subtotal</span>
            <span>₹{(subtotalPaise / 100).toFixed(2)}</span>
          </div>

          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>GST ({settings?.tax_rate_percent || 5}%)</span>
            <span>₹{(taxPaise / 100).toFixed(2)}</span>
          </div>

          {orderType === 'takeaway' && packagingChargePaise > 0 && (
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Packaging Charges</span>
              <span>₹{(packagingChargePaise / 100).toFixed(2)}</span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between font-black text-sm text-slate-900 dark:text-white">
            <span>To Pay (approx)</span>
            <span>₹{(grandTotalPaise / 100).toFixed(2)}</span>
          </div>
        </div>
      </main>

      {/* Sticky Bottom Checkout Trigger */}
      <div className="fixed bottom-4 left-4 right-4 z-40 max-w-xl mx-auto">
        <button
          onClick={handleProceedToCheckout}
          className="w-full bg-rose-600 hover:bg-rose-500 text-white rounded-2xl p-4 shadow-xl shadow-rose-900/30 flex items-center justify-between font-bold text-sm transition-transform active:scale-98"
          style={{ backgroundColor: restaurant?.primary_color || undefined }}
        >
          <div>
            <div className="text-xs text-rose-100">Step 2: Customer Mobile</div>
            <div className="text-base font-black">₹{(grandTotalPaise / 100).toFixed(0)}</div>
          </div>
          <div className="flex items-center gap-1">
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>
      </div>
    </div>
  );
};
