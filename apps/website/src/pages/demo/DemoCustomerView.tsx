import React, { useState } from 'react';
import { 
  Search, 
  ShoppingBag, 
  Plus, 
  Minus, 
  Trash2, 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  UtensilsCrossed, 
  Flame, 
  Bell, 
  RotateCcw, 
  Sparkles, 
  ChevronRight,
  Droplets,
  CreditCard,
  Check,
  Receipt
} from 'lucide-react';
import { useDemo } from './DemoContext.js';
import { DemoQrScanner } from './DemoQrScanner.js';
import { DemoItemModal } from './DemoItemModal.js';
import { MenuItem } from '../../types/index.js';

export const DemoCustomerView: React.FC = () => {
  const {
    categories,
    isLoadingMenu,
    menuError,
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    subtotalPaise,
    taxPaise,
    packagingChargePaise,
    grandTotalPaise,
    demoOrder,
    workflowStage,
    setWorkflowStage,
    confirmDemoPayment,
    requestService,
    restartDemo
  } = useDemo();

  // Local UI states
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState<'all' | 'veg' | 'non_veg'>('all');
  const [activeModalItem, setActiveModalItem] = useState<MenuItem | null>(null);

  // Guest checkout form inputs
  const [customerName, setCustomerName] = useState('Harshvardhan');
  const [customerPhone, setCustomerPhone] = useState('9876543210');
  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serviceNotice, setServiceNotice] = useState<string | null>(null);

  const handleRequestService = (type: 'water' | 'waiter' | 'bill') => {
    requestService(type);
    const msg = 
      type === 'water' ? 'Water bottle request sent to waiter!' :
      type === 'bill' ? 'Final bill requested from waiter!' : 'Floor waiter called to Table 1!';
    setServiceNotice(msg);
    setTimeout(() => setServiceNotice(null), 3000);
  };

  const handlePayNow = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      confirmDemoPayment(customerName, customerPhone, orderNotes);
      setIsSubmitting(false);
    }, 600);
  };

  // 1. Stage: QR Code Scanner
  if (workflowStage === 'qr_scan') {
    return <DemoQrScanner />;
  }

  // 2. Stage: Cart View
  if (workflowStage === 'cart_view') {
    return (
      <div className="w-full h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col justify-between overflow-hidden">
        {/* Cart Top Bar */}
        <div className="p-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-10 shadow-sm shrink-0">
          <button
            onClick={() => setWorkflowStage('menu_browsing')}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-500"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Menu
          </button>
          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500">Table 1</span>
            <h3 className="text-xs font-black">Your Order Cart</h3>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="p-4 flex-1 overflow-y-auto space-y-3">
          {cartItems.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <ShoppingBag className="w-12 h-12 mx-auto mb-2 opacity-40" />
              <p className="text-xs font-semibold">Your cart is empty</p>
              <button
                onClick={() => setWorkflowStage('menu_browsing')}
                className="mt-3 px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold"
              >
                Explore Menu
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.id}
                className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        item.menuItem.dietary_type === 'non_veg' ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                    />
                    <h4 className="text-xs font-bold truncate text-slate-900 dark:text-white">
                      {item.menuItem.name}
                    </h4>
                  </div>
                  {item.selectedVariant && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.selectedVariant.name}
                    </p>
                  )}
                  {item.selectedModifiers && item.selectedModifiers.length > 0 && (
                    <p className="text-[10px] text-slate-400 truncate">
                      +{item.selectedModifiers.map((m: any) => m.name).join(', ')}
                    </p>
                  )}
                  <p className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400 mt-1">
                    ₹{item.totalPricePaise / 100}
                  </p>
                </div>

                {/* Qty controls */}
                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 rounded-xl p-1 shrink-0">
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-5 text-center text-xs font-bold font-mono">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, 1)}
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}

          {cartItems.length > 0 && (
            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-mono">₹{subtotalPaise / 100}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>GST (5%)</span>
                <span className="font-mono">₹{taxPaise / 100}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Dine-In Service</span>
                <span className="text-emerald-500 font-bold uppercase text-[10px]">Free</span>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between font-black text-sm">
                <span>To Pay</span>
                <span className="font-mono text-rose-600 dark:text-rose-400">
                  ₹{grandTotalPaise / 100}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Cart Bottom Checkout Button */}
        {cartItems.length > 0 && (
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
            <button
              onClick={() => setWorkflowStage('checkout')}
              className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-bold text-xs flex items-center justify-between shadow-lg shadow-rose-600/20 active:scale-[0.98] transition-all"
            >
              <span>Continue to Checkout</span>
              <span className="font-mono font-black">₹{grandTotalPaise / 100} →</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // 3. Stage: Checkout View
  if (workflowStage === 'checkout') {
    return (
      <div className="w-full h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col justify-between overflow-hidden">
        {/* Header */}
        <div className="p-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-10 shadow-sm shrink-0">
          <button
            onClick={() => setWorkflowStage('cart_view')}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-500"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Cart
          </button>
          <span className="text-xs font-black">Checkout &amp; Pay</span>
        </div>

        {/* Form Body */}
        <div className="p-4 flex-1 overflow-y-auto space-y-4 text-xs">
          {/* Table Dine-In Tag */}
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-rose-500">Dining Location</p>
              <h4 className="font-black text-rose-700 dark:text-rose-300">Royal Spice • Table 1</h4>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-bold">
              Dine-In
            </span>
          </div>

          {/* Guest Name & Mobile */}
          <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Guest Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-rose-500 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Phone Number (for SMS Bill)
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-rose-500 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Special Kitchen Instructions (Optional)
              </label>
              <input
                type="text"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Less spicy, extra napkins..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-rose-500 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Payment Method simulation */}
          <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Payment Simulation
            </p>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-emerald-700 dark:text-emerald-400">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                <span className="font-bold text-xs">Simulated Instant UPI / Card</span>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                Zero Charge
              </span>
            </div>
            <p className="text-[10px] text-slate-400 italic">
              * Payment is simulated safely in-memory without contacting bank gateways or modifying databases.
            </p>
          </div>
        </div>

        {/* Submit Button */}
        <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
          <button
            onClick={handlePayNow}
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs flex items-center justify-between shadow-lg shadow-emerald-600/20 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Simulating Payment...' : 'Pay & Send to Kitchen'}</span>
            <span className="font-mono font-black">₹{grandTotalPaise / 100}</span>
          </button>
        </div>
      </div>
    );
  }

  // 4. Stage: Order Flying / Kitchen Cooking / Waiter Serving (Live Order Tracking)
  if (
    workflowStage === 'order_flying' ||
    workflowStage === 'kitchen_cooking' ||
    workflowStage === 'waiter_serving'
  ) {
    const isPreparing = workflowStage === 'kitchen_cooking';
    const isReadyOrServing = workflowStage === 'waiter_serving';

    return (
      <div className="w-full h-full bg-slate-950 text-white flex flex-col justify-between p-4 relative overflow-hidden">
        {/* Header */}
        <div className="text-center pt-1 shrink-0">
          <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-400 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Live Table Status
          </span>
          <h2 className="text-sm font-black text-white mt-1">
            Royal Spice Bistro • Table 1
          </h2>
          <p className="text-[11px] font-mono text-slate-400">
            Order #{demoOrder?.orderNumber || 'DEMO-101'}
          </p>
        </div>

        {/* Status Animation Card */}
        <div className="my-auto py-3 space-y-3 flex-1 flex flex-col justify-center">
          <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl relative overflow-hidden text-center">
            {/* Animated Glow */}
            <div className="w-14 h-14 rounded-2xl bg-rose-600/20 border border-rose-500/40 text-rose-500 flex items-center justify-center mx-auto mb-2 shadow-lg">
              {isReadyOrServing ? (
                <Bell className="w-7 h-7 text-amber-400 animate-bounce" />
              ) : (
                <Flame className="w-7 h-7 text-rose-500 animate-pulse" />
              )}
            </div>

            <h3 className="text-sm font-black text-white">
              {isReadyOrServing
                ? 'Your Food is Ready!'
                : isPreparing
                ? 'Chef is Preparing Your Dishes'
                : 'Order Sent to Kitchen'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 max-w-xs mx-auto">
              {isReadyOrServing
                ? 'Our floor waiter is bringing your hot plates to Table 1 now.'
                : 'Watch the Kitchen KDS panel on the right start cooking!'}
            </p>

            {/* Step Progress Line */}
            <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-4 gap-1 text-center">
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold">
                  ✓
                </div>
                <span className="text-[9px] font-bold text-emerald-400 mt-1">Placed</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center text-[10px] font-bold animate-pulse">
                  🍳
                </div>
                <span className="text-[9px] font-bold text-rose-400 mt-1">Kitchen</span>
              </div>
              <div className="flex flex-col items-center">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isReadyOrServing ? 'bg-amber-500 text-white animate-bounce' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  🔔
                </div>
                <span
                  className={`text-[9px] font-bold mt-1 ${
                    isReadyOrServing ? 'text-amber-400' : 'text-slate-500'
                  }`}
                >
                  Ready
                </span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-6 h-6 rounded-full bg-slate-800 text-slate-500 flex items-center justify-center text-[10px] font-bold">
                  🍽️
                </div>
                <span className="text-[9px] font-bold text-slate-500 mt-1">Served</span>
              </div>
            </div>
          </div>

          {/* Quick Waiter Requests inside customer phone */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleRequestService('water')}
              className="p-2 rounded-2xl bg-slate-900 border border-slate-800 hover:border-sky-500/50 text-slate-300 hover:text-sky-400 text-center transition-all group"
            >
              <Droplets className="w-4 h-4 text-sky-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-bold block">Water</span>
              <p className="text-[9px] text-slate-500">Bottle</p>
            </button>

            <button
              onClick={() => handleRequestService('waiter')}
              className="p-2 rounded-2xl bg-slate-900 border border-slate-800 hover:border-rose-500/50 text-slate-300 hover:text-rose-400 text-center transition-all group"
            >
              <Bell className="w-4 h-4 text-rose-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-bold block">Call Waiter</span>
              <p className="text-[9px] text-slate-500">Service</p>
            </button>

            <button
              onClick={() => handleRequestService('bill')}
              className="p-2 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 text-slate-300 hover:text-emerald-400 text-center transition-all group"
            >
              <Receipt className="w-4 h-4 text-emerald-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-bold block">Get Bill</span>
              <p className="text-[9px] text-slate-500">Settle</p>
            </button>
          </div>

          {serviceNotice && (
            <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs text-center font-bold animate-fade-in">
              {serviceNotice}
            </div>
          )}
        </div>

        {/* Bottom helper tip */}
        <div className="text-center pb-1 shrink-0">
          <p className="text-[10px] text-slate-400">
            👉 Tap <span className="font-bold text-rose-400">Kitchen</span> tab to start cooking or <span className="font-bold text-sky-400">Waiter</span> tab to serve!
          </p>
        </div>
      </div>
    );
  }

  // 5. Stage: Order Completed (Thermal Receipt & Restart Demo)
  if (workflowStage === 'order_completed') {
    return (
      <div className="w-full h-full bg-slate-900 text-slate-900 flex flex-col justify-between p-4 overflow-y-auto">
        <div className="text-center pt-1 mb-2 shrink-0">
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-black uppercase tracking-wider">
            ✓ Order Completed &amp; Served
          </span>
        </div>

        {/* Thermal Receipt Paper Card */}
        <div className="bg-[#fffdf8] p-5 rounded-2xl shadow-2xl border-2 border-slate-200 text-slate-900 font-mono text-xs max-w-sm mx-auto w-full my-auto">
          {/* Restaurant Header */}
          <div className="text-center pb-3 border-b border-dashed border-slate-300">
            <h2 className="font-black text-sm tracking-tight text-slate-950 font-sans">
              ROYAL SPICE BISTRO
            </h2>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Fine Dining &amp; Bar • Pune Node
            </p>
            <p className="text-[9px] text-slate-400">GSTIN: 27AABCS1429B1Z</p>
          </div>

          {/* Metadata */}
          <div className="py-2 border-b border-dashed border-slate-300 text-[10px] space-y-0.5 text-slate-600">
            <div className="flex justify-between">
              <span>Order #: {demoOrder?.orderNumber || 'DEMO-101'}</span>
              <span className="font-bold text-slate-900">TABLE 1</span>
            </div>
            <div className="flex justify-between">
              <span>Guest: {demoOrder?.customerName || 'Harshvardhan'}</span>
              <span>Dine-In</span>
            </div>
            <div className="flex justify-between">
              <span>Date: {new Date().toLocaleDateString('en-IN')}</span>
              <span>{new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>

          {/* Itemized list */}
          <div className="py-2 border-b border-dashed border-slate-300 space-y-1">
            {demoOrder?.items.map((item) => (
              <div key={item.id} className="flex justify-between items-start text-[11px]">
                <div className="flex-1 pr-2">
                  <div className="font-bold text-slate-900 leading-tight">
                    {item.quantity}x {item.menuItem.name}
                  </div>
                  {item.selectedVariant && (
                    <div className="text-[9px] text-slate-500">{item.selectedVariant.name}</div>
                  )}
                </div>
                <span className="font-bold text-slate-900">
                  ₹{item.totalPricePaise / 100}
                </span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="py-2 space-y-0.5 text-[11px]">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>₹{(demoOrder?.subtotalPaise || 0) / 100}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>CGST (2.5%)</span>
              <span>₹{((demoOrder?.taxPaise || 0) / 2) / 100}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>SGST (2.5%)</span>
              <span>₹{((demoOrder?.taxPaise || 0) / 2) / 100}</span>
            </div>
            <div className="flex justify-between font-black text-sm text-slate-950 pt-1.5 border-t border-dashed border-slate-400">
              <span>TOTAL PAID</span>
              <span>₹{(demoOrder?.grandTotalPaise || 0) / 100}</span>
            </div>
          </div>

          {/* Stamp */}
          <div className="mt-2.5 p-1 rounded-lg border-2 border-emerald-600 text-emerald-700 text-center font-sans font-black text-[10px] uppercase tracking-widest">
            PAID IN FULL • DEMO UPI
          </div>

          <p className="text-[9px] text-center text-slate-400 mt-1.5 font-sans">
            Thank you for dining at Royal Spice Bistro!
          </p>
        </div>

        {/* Restart Demo Button */}
        <div className="pt-2 shrink-0">
          <button
            onClick={restartDemo}
            className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 active:scale-[0.98] transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart Interactive Demo</span>
          </button>
        </div>
      </div>
    );
  }

  // 6. Stage: Menu Browsing (Default customer menu view matching Royal_Spice_Bistro.html)
  const filteredCategories = categories.map((cat) => ({
    ...cat,
    items: cat.items.filter((item) => {
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchDietary = dietaryFilter === 'all' ? true : item.dietary_type === dietaryFilter;
      return matchSearch && matchDietary;
    })
  })).filter((cat) => selectedCategory === 'all' || cat.id === selectedCategory || cat.items.length > 0);

  return (
    <div className="w-full h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col justify-between relative overflow-hidden select-none">
      {/* Top Royal Spice Header */}
      <div className="p-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="text-sm font-black tracking-tight text-slate-900 dark:text-white">
                Royal Spice Bistro
              </h2>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Table 1 • Live Digital Menu
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleRequestService('water')}
              className="p-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 text-[10px] font-bold flex items-center gap-1 hover:bg-sky-500/20"
              title="Request Water Bottle"
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>Water</span>
            </button>
            <button
              onClick={() => handleRequestService('waiter')}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[10px] font-bold flex items-center gap-1 hover:bg-rose-500/20"
              title="Call Waiter"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Waiter</span>
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div className="mt-2 relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dishes, drinks..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-1 focus:ring-rose-500"
          />
        </div>

        {/* Dietary Filter Pills */}
        <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-0.5 scrollbar-none">
          <button
            onClick={() => setDietaryFilter('all')}
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 transition-all ${
              dietaryFilter === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            All Items
          </button>
          <button
            onClick={() => setDietaryFilter('veg')}
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 transition-all flex items-center gap-1 ${
              dietaryFilter === 'veg'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Pure Veg
          </button>
          <button
            onClick={() => setDietaryFilter('non_veg')}
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 transition-all flex items-center gap-1 ${
              dietaryFilter === 'non_veg'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Non-Veg
          </button>
        </div>
      </div>

      {/* Service Request Banner if triggered */}
      {serviceNotice && (
        <div className="bg-emerald-500 text-white text-[11px] font-bold py-1 px-3 text-center shadow-md animate-fade-in shrink-0">
          {serviceNotice}
        </div>
      )}

      {/* Menu Categories and Items Scroll matching Royal_Spice_Bistro.html */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {isLoadingMenu ? (
          <div className="text-center py-12 text-slate-400">
            <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs">Loading Royal Spice Dishes...</p>
          </div>
        ) : menuError ? (
          <div className="text-center py-8 text-rose-500 text-xs">
            {menuError}
          </div>
        ) : (
          filteredCategories.map((category) => (
            <div key={category.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {category.name}
                </h3>
                <span className="text-[10px] text-slate-400 font-bold">
                  {category.items.length} dishes
                </span>
              </div>

              {/* Grid of Dishes */}
              <div className="grid grid-cols-1 gap-2.5">
                {category.items.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setActiveModalItem(item)}
                    className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-rose-500/40 shadow-sm flex items-center justify-between gap-3 cursor-pointer transition-all hover:shadow-md active:scale-[0.99]"
                  >
                    {/* Item Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            item.dietary_type === 'non_veg' ? 'bg-rose-500' : 'bg-emerald-500'
                          }`}
                        />
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {item.name}
                        </h4>
                      </div>
                      {item.description && (
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                          {item.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-mono font-black text-slate-900 dark:text-white">
                          ₹{item.base_price_paise / 100}
                        </span>
                        {item.variants && item.variants.length > 0 && (
                          <span className="text-[9px] text-rose-500 font-bold uppercase tracking-wider">
                            Customizable
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Thumbnail & Add Button */}
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <UtensilsCrossed className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                        </div>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveModalItem(item);
                        }}
                        className="absolute bottom-1 right-1 px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-black text-[10px] shadow-md flex items-center gap-0.5"
                      >
                        <Plus className="w-2.5 h-2.5" /> ADD
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Floating View Cart Bar */}
      {cartCount > 0 && (
        <div className="p-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 sticky bottom-0 z-20 shadow-xl shrink-0">
          <button
            onClick={() => setWorkflowStage('cart_view')}
            className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white rounded-2xl font-bold text-xs flex items-center justify-between shadow-lg shadow-rose-600/30 transition-all"
          >
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center text-[10px] font-black">
                {cartCount}
              </span>
              <span>View Cart</span>
            </div>
            <div className="flex items-center gap-1 font-mono font-black">
              <span>₹{grandTotalPaise / 100}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      )}

      {/* Customization Modal */}
      {activeModalItem && (
        <DemoItemModal
          item={activeModalItem}
          onClose={() => setActiveModalItem(null)}
          onAddToCart={(item, variant, modifiers) => {
            addToCart(item, variant, modifiers);
          }}
        />
      )}
    </div>
  );
};
