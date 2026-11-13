import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Search, 
  ShoppingBag, 
  Clock, 
  Plus, 
  Minus, 
  Trash2, 
  ArrowLeft, 
  CheckCircle2, 
  CheckCircle,
  UtensilsCrossed, 
  Utensils,
  ChefHat,
  RefreshCw,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Flame, 
  Bell, 
  RotateCcw, 
  Sparkles, 
  ChevronRight, 
  ChevronLeft,
  Droplets, 
  CreditCard, 
  Check, 
  Receipt,
  ShieldCheck,
  X
} from 'lucide-react';
import { useDemo } from './DemoContext.js';
import { DemoQrScanner } from './DemoQrScanner.js';
import { DemoItemModal } from './DemoItemModal.js';
import { WaterBottleIcon } from '../../components/WaterBottleIcon.js';
import { ReceiptModal } from '../../components/ReceiptModal.js';
import { MenuItem } from '../../types/index.js';

/* Horizontal swipe row for one category - EXACT code from Menu.tsx */
const CategoryRow: React.FC<{
  items: MenuItem[];
  onSelect: (item: MenuItem) => void;
}> = ({ items, onSelect }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateArrows = () => {
    const el = rowRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, [items]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.75, 200), behavior: 'smooth' });
  };

  return (
    <div className="relative group/row">
      <div
        ref={rowRef}
        onScroll={updateArrows}
        className="menu-row flex gap-3.5 overflow-x-auto snap-x snap-mandatory scroll-smooth px-3 pb-3 -mx-3 scrollbar-none"
      >
        {items.map((item) => (
          <article
            key={item.id}
            onClick={() => item.is_available && onSelect(item)}
            className={`snap-start shrink-0 w-[78%] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/70 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 ease-out overflow-hidden ${
              item.is_available ? 'cursor-pointer' : 'opacity-70'
            }`}
          >
            {/* Image box with exact 4/3 aspect ratio */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.name}
                  loading="lazy"
                  className={`w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-105 ${
                    item.is_available ? '' : 'grayscale'
                  }`}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
                  <UtensilsCrossed className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                </div>
              )}

              {/* Soft bottom fade */}
              <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />

              {/* Dietary mark */}
              <span
                className={`absolute top-2.5 left-2.5 w-4 h-4 rounded-md bg-white/95 flex items-center justify-center border-2 ${
                  item.dietary_type === 'non_veg' ? 'border-rose-500' : 'border-emerald-500'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    item.dietary_type === 'non_veg' ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                />
              </span>

              {/* Price tag, bottom-right inside image */}
              <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-xl bg-white/95 dark:bg-slate-900/90 backdrop-blur shadow-md text-xs font-black text-slate-900 dark:text-white">
                ₹{(item.base_price_paise / 100).toFixed(0)}
              </div>
            </div>

            {/* Details */}
            <div className="p-3 flex flex-col gap-2">
              <div>
                <h3 className="font-bold text-[13px] text-slate-900 dark:text-white leading-snug line-clamp-1">
                  {item.name}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 min-h-[2rem]">
                  {item.description || 'Freshly prepared at Royal Spice Bistro'}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
                  <Clock className="w-3 h-3" />
                  <span>{item.preparation_time_minutes || 20} min</span>
                </div>

                {item.is_available ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(item);
                    }}
                    className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-1.5 rounded-xl text-[11px] flex items-center gap-1 transition-all active:scale-95 shadow-sm"
                  >
                    <Plus className="w-3 h-3" />
                    <span>ADD</span>
                  </button>
                ) : (
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    Sold Out
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
        <div className="shrink-0 w-1" aria-hidden />
      </div>

      {/* Left/Right scroll indicators */}
      {canLeft && (
        <button
          onClick={() => scrollByCard(-1)}
          aria-label="Scroll left"
          className="flex absolute left-1 top-24 -translate-y-1/2 w-7 h-7 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md items-center justify-center text-slate-700 dark:text-slate-200"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      )}
      {canRight && (
        <button
          onClick={() => scrollByCard(1)}
          aria-label="Scroll right"
          className="flex absolute right-1 top-24 -translate-y-1/2 w-7 h-7 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md items-center justify-center text-slate-700 dark:text-slate-200"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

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
    settleTableBill,
    restartDemo
  } = useDemo();

  // Local UI states
  const [activeCategoryId, setActiveCategoryId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState<'all' | 'veg' | 'non_veg'>('all');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  // Guest checkout form inputs
  const [customerName, setCustomerName] = useState('Harshvardhan');
  const [customerPhone, setCustomerPhone] = useState('9876543210');
  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serviceNotice, setServiceNotice] = useState<string | null>(null);
  const [isCallingStaffModal, setIsCallingStaffModal] = useState(false);

  // Order Tracking states matching Royal_Spice_Bistro_3 (1).html
  const [isOrderExpanded, setIsOrderExpanded] = useState(true);
  const [isCallingWater, setIsCallingWater] = useState(false);
  const [isPayingOnline, setIsPayingOnline] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [waiterCallSuccess, setWaiterCallSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (categories.length > 0 && !activeCategoryId) {
      setActiveCategoryId(categories[0].id);
    }
  }, [categories, activeCategoryId]);

  const handleRequestService = (type: 'water' | 'waiter' | 'bill') => {
    requestService(type);
    setIsCallingStaffModal(false);
    setIsCallingWater(false);
    const msg = 
      type === 'water' ? 'Floor captain called for Table 1! Water bottle requested.' :
      type === 'bill' ? 'Final bill requested for Table 1! Floor captain is on the way.' : 'Floor captain called for Table 1! Someone is on the way.';
    setWaiterCallSuccess(msg);
    setServiceNotice(msg);
    setTimeout(() => {
      setWaiterCallSuccess(null);
      setServiceNotice(null);
    }, 6000);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleSimulatePayOnline = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setIsPayingOnline(false);
      settleTableBill('1', 'Demo UPI');
      try {
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      } catch {}
    }, 900);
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
        <div className="p-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-10 shadow-sm shrink-0">
          <button
            onClick={() => setWorkflowStage('menu_browsing')}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-600"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Menu
          </button>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Table 1</span>
              <h3 className="text-xs font-black">Your Order Cart</h3>
            </div>
            <button
              type="button"
              onClick={() => setWorkflowStage('menu_browsing')}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-all active:scale-90"
              aria-label="Close Cart"
              title="Close Cart"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="p-3.5 flex-1 overflow-y-auto space-y-3">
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
                <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl p-1 shrink-0">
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
            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs shadow-sm">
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
              className="w-full bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white font-bold py-4 px-6 rounded-2xl text-base transition-all shadow-xl shadow-rose-900/30 flex items-center justify-between"
            >
              <span>Continue to Checkout</span>
              <span className="font-mono font-black text-lg">₹{grandTotalPaise / 100} →</span>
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
        <div className="p-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-10 shadow-sm shrink-0">
          <button
            onClick={() => setWorkflowStage('cart_view')}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-600"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Cart
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black">Checkout &amp; Pay</span>
            <button
              type="button"
              onClick={() => setWorkflowStage('menu_browsing')}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-all active:scale-90"
              aria-label="Cancel Checkout"
              title="Close Checkout"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-3.5 flex-1 overflow-y-auto space-y-3.5 text-xs">
          {/* Table Dine-In Tag */}
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Dining Location</p>
              <h4 className="font-black text-rose-700 dark:text-rose-300">Royal Spice Bistro • Table 1</h4>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-bold">
              Dine-In
            </span>
          </div>

          {/* Guest Name & Mobile */}
          <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5 shadow-sm">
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
            className="w-full bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white font-bold py-4 px-6 rounded-2xl text-base transition-all shadow-xl shadow-rose-900/30 flex items-center justify-between disabled:opacity-50"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              <span>{isSubmitting ? 'Transmitting to Kitchen...' : 'Confirm & Place Order'}</span>
            </div>
            <span className="font-mono font-black text-lg">₹{grandTotalPaise / 100}</span>
          </button>
        </div>
      </div>
    );
  }

  // 4. Stage: Order Placed / Flying / Kitchen Cooking / Waiter Serving / Completed
  // (EXACT layout and animations matching Royal_Spice_Bistro_3 (1).html & CustomerOrderTracking.tsx)
  if (
    workflowStage === 'order_flying' ||
    workflowStage === 'kitchen_cooking' ||
    workflowStage === 'waiter_serving' ||
    workflowStage === 'order_completed'
  ) {
    const isPaidInFull = Boolean(
      demoOrder?.paidAt ||
      demoOrder?.status === 'completed' ||
      demoOrder?.paymentMethod === 'Demo UPI' ||
      demoOrder?.paymentMethod === 'Paid in Full' ||
      demoOrder?.paymentMethod?.includes('Paid')
    );

    const steps = [
      { key: 'placed', label: 'Order Placed', desc: 'Received by kitchen' },
      { key: 'accepted', label: 'Order Accepted', desc: 'Queued for preparation' },
      { key: 'preparing', label: 'Preparing Food', desc: 'Cooking fresh right now' },
      { key: 'ready', label: 'Ready to Serve', desc: 'Food plated hot & ready' },
      { key: 'served', label: 'Served', desc: 'Delivered to your table. Enjoy!' }
    ];

    const getStepStatus = (stepIndex: number) => {
      let activeIndex = 1; // accepted
      if (workflowStage === 'order_flying') activeIndex = 1;
      else if (workflowStage === 'kitchen_cooking') activeIndex = 2;
      else if (workflowStage === 'waiter_serving') activeIndex = 3;
      else if (workflowStage === 'order_completed') activeIndex = 4;

      const isComplete = workflowStage === 'order_completed';
      const isDone = isComplete ? true : stepIndex < activeIndex;
      const isCurrent = !isComplete && stepIndex === activeIndex;

      return { isDone, isCurrent };
    };

    const renderStatusBadge = () => {
      if (workflowStage === 'order_completed' || isPaidInFull) {
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
            Completed
          </span>
        );
      }
      if (workflowStage === 'waiter_serving') {
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500 text-white shadow-sm flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white"></span>
            </span>
            Ready to Serve
          </span>
        );
      }
      if (workflowStage === 'kitchen_cooking') {
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
            <ChefHat className="w-3 h-3 text-amber-700 animate-bounce" />
            Cooking Fresh
          </span>
        );
      }
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
          Order Accepted
        </span>
      );
    };

    const totalBillPaise = demoOrder?.grandTotalPaise || 50500;
    const subtotal = demoOrder?.subtotalPaise || 47000;
    const orderItems = demoOrder?.items || [];
    const itemsSummary = orderItems.length > 0
      ? orderItems.map((it) => `${it.quantity}x ${it.menuItem.name}`).join(', ')
      : '1x Kadai Paneer';

    const receiptData = demoOrder ? {
      orderNumber: demoOrder.orderNumber,
      roundNumber: demoOrder.roundNumber || 1,
      tableNumber: '1',
      orderType: 'dine_in' as const,
      createdAt: demoOrder.createdAt,
      items: demoOrder.items.map((it) => ({
        name: it.menuItem.name,
        name_snapshot: it.menuItem.name,
        quantity: it.quantity,
        total_price_paise: it.totalPricePaise,
        unit_price_paise: it.unitPricePaise,
        variant_name_snapshot: it.selectedVariant?.name
      })),
      subtotal_paise: demoOrder.subtotalPaise,
      tax_paise: demoOrder.taxPaise,
      grand_total_paise: demoOrder.grandTotalPaise,
      paymentMethod: isPaidInFull ? (demoOrder.paymentMethod || 'Paid in Full') : 'Unpaid (Running Bill)',
      invoiceNumber: `INV-${demoOrder.orderNumber}`
    } : null;

    return (
      <div className="w-full h-full bg-slate-50 text-slate-900 overflow-y-auto relative font-sans select-none pb-20">
        {/* Top Water Bottle Peek (Fixed/Absolute to Phone Screen) */}
        <button
          type="button"
          onClick={() => setIsCallingWater(true)}
          aria-label="Order a water bottle"
          className="absolute top-[3.8rem] right-0 z-40 w-[5.5rem] h-28 flex items-center justify-start water-peek cursor-pointer"
        >
          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-sky-400/25 blur-xl pointer-events-none" />
          <span className="relative block w-[4.25rem] h-24 -rotate-[62deg] origin-center drop-shadow-[0_6px_8px_rgba(14,116,144,0.35)]">
            <WaterBottleIcon className="w-full h-full" capColor="#e11d48" />
          </span>
        </button>

        {/* Header matching Royal_Spice_Bistro_3 (1).html */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
          <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between">
            <button
              onClick={() => setWorkflowStage('menu_browsing')}
              className="text-slate-600 hover:text-slate-900 flex items-center gap-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              Menu
            </button>
            <div className="text-center">
              <h1 className="font-bold text-sm">Order Tracking</h1>
              <div className="text-[10px] text-slate-400 font-mono">
                Table 1 • #{demoOrder?.orderNumber || 'DEMO-101'}
              </div>
            </div>
            <button
              onClick={handleRefresh}
              aria-label="Refresh Status"
              className="text-slate-500 hover:text-slate-900 p-2"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-rose-600' : ''}`} />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="max-w-md mx-auto px-4 py-6 space-y-5">
          {/* Waiter Call Toast Notification */}
          {waiterCallSuccess && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-500 text-amber-900 text-xs font-bold flex items-center gap-2.5 animate-bounce">
              <Bell className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{waiterCallSuccess}</span>
            </div>
          )}

          {/* Global Payment Banner */}
          {isPaidInFull ? (
            <div className="p-5 rounded-3xl bg-emerald-50 border-2 border-emerald-500 text-emerald-950 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-black text-sm text-emerald-900">PAID • Bill Settled</div>
                  <div className="text-xs text-emerald-700">All orders paid • Total ₹{(totalBillPaise / 100).toFixed(2)}</div>
                </div>
              </div>
              <button
                onClick={() => setIsReceiptOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-900/20 flex items-center gap-1.5 shrink-0"
              >
                <Receipt className="w-3.5 h-3.5" />
                Receipt
              </button>
            </div>
          ) : (
            <div className="p-5 rounded-3xl bg-rose-50/80 border border-rose-200 text-rose-950 shadow-sm flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Unpaid Amount</span>
                <div className="text-xl font-black text-rose-600">₹{(totalBillPaise / 100).toFixed(2)}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Total Bill: ₹{(totalBillPaise / 100).toFixed(2)}
                </div>
              </div>
              <button
                onClick={() => setIsPayingOnline(true)}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-900/20 flex items-center gap-1.5 shrink-0"
              >
                <CreditCard className="w-4 h-4" />
                Pay Online
              </button>
            </div>
          )}

          {/* ORDER CARD (Accordion) */}
          <div className="space-y-4">
            <div className="bg-white border rounded-3xl shadow-sm overflow-hidden transition-all duration-200 border-rose-300 ring-1 ring-rose-200">
              <button
                type="button"
                onClick={() => setIsOrderExpanded(!isOrderExpanded)}
                className="w-full p-5 flex items-center justify-between text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold shrink-0 ${
                    isPaidInFull 
                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                      : 'bg-rose-50 text-rose-600 border border-rose-200'
                  }`}>
                    <Utensils className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-sm text-slate-900">
                        Order 1
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        (#{demoOrder?.orderNumber || 'DEMO-101'})
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {itemsSummary}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 ml-3">
                  <div className="text-right">
                    <div className="text-xs font-black text-slate-900 font-mono">
                      {isPaidInFull ? (
                        <span className="text-emerald-600 font-bold">PAID</span>
                      ) : (
                        `₹${(subtotal / 100).toFixed(0)}`
                      )}
                    </div>
                    <div className="mt-0.5">
                      {renderStatusBadge()}
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                    {isOrderExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </button>

              {/* Expanded Stepper & Dishes */}
              {isOrderExpanded && (
                <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-5 animate-in fade-in duration-200">
                  {/* Live Progress Stepper */}
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                      Cooking &amp; Delivery Progress
                    </div>
                    <div className="space-y-4">
                      {steps.map((step, idx) => {
                        const { isDone, isCurrent } = getStepStatus(idx);

                        return (
                          <div key={step.key} className="flex items-start gap-3.5 relative">
                            {idx < steps.length - 1 && (
                              <div
                                className={`absolute left-3.5 top-7 w-0.5 h-7 -ml-[1px] transition-colors ${
                                  isDone ? 'bg-emerald-500' : 'bg-slate-200'
                                }`}
                              />
                            )}

                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 z-10 transition-all ${
                                isDone
                                  ? 'bg-emerald-500 text-white shadow-sm'
                                  : isCurrent
                                  ? 'bg-rose-600 text-white ring-4 ring-rose-500/20 animate-pulse'
                                  : 'bg-slate-100 text-slate-400'
                              }`}
                            >
                              {isDone ? <CheckCircle className="w-4 h-4" /> : idx + 1}
                            </div>

                            <div>
                              <div className={`font-bold text-xs ${
                                isCurrent ? 'text-rose-600' : isDone ? 'text-slate-900 font-bold' : 'text-slate-400'
                              }`}>
                                {step.label}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                {step.desc}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dishes in this order */}
                  <div className="bg-slate-50 rounded-2xl p-4 space-y-2 border border-slate-100">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 pb-1.5 border-b border-slate-200/60 flex items-center justify-between">
                      <span>Dishes in Order 1 ({orderItems.length})</span>
                      <span className="font-mono text-slate-700">₹{(subtotal / 100).toFixed(0)}</span>
                    </div>

                    <div className="divide-y divide-slate-200/60">
                      {orderItems.map((item, iIdx) => (
                        <div key={item.id || iIdx} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-semibold text-slate-800">
                              {item.quantity}x {item.menuItem.name}
                            </div>
                            {item.selectedVariant && (
                              <div className="text-[10px] text-slate-400">
                                {item.selectedVariant.name}
                              </div>
                            )}
                          </div>
                          <span className="font-bold text-slate-700 font-mono">
                            ₹{(item.totalPricePaise / 100).toFixed(0)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Order Footer: Payment Status & Print Receipt */}
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400 font-semibold">Payment:</span>
                      {isPaidInFull ? (
                        <span className="font-extrabold text-emerald-600 flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> PAID
                        </span>
                      ) : (
                        <span className="font-bold text-rose-600">Pending (₹{(totalBillPaise / 100).toFixed(0)})</span>
                      )}
                    </div>

                    {isPaidInFull && (
                      <button
                        type="button"
                        onClick={() => setIsReceiptOpen(true)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm flex items-center gap-1.5"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        Receipt
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Controls matching Royal_Spice_Bistro_3 (1).html */}
          <div className="space-y-3 pt-2">
            {/* Button 1: Call Waiter / Request Service */}
            <button
              onClick={() => handleRequestService('waiter')}
              className="w-full bg-amber-500 hover:bg-amber-600 active:scale-98 text-slate-950 font-black py-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {waiterCallSuccess ? 'Waiter Called ✓' : 'Call Waiter / Request Service'}
            </button>

            {/* Button 2: Pay Bill Online (Only shown if NOT all paid yet) */}
            {!isPaidInFull && (
              <button
                onClick={() => setIsPayingOnline(true)}
                className="w-full bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-black py-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 transition-all cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                Pay Unpaid Amount Online • ₹{(totalBillPaise / 100).toFixed(2)}
              </button>
            )}

            {/* Button 3: Add More Dishes to this Table */}
            <button
              onClick={() => setWorkflowStage('menu_browsing')}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add More Dishes to this Table
            </button>

            {/* Button 4: Running Bill */}
            <button
              onClick={() => setIsReceiptOpen(true)}
              className="w-full bg-white hover:bg-slate-100 text-slate-800 font-bold py-3.5 rounded-2xl text-xs flex items-center justify-center gap-2 border border-slate-200 transition-all cursor-pointer"
            >
              <Receipt className="w-4 h-4" />
              View Total Running Table Bill
            </button>

            {/* Button 5: View & Print Paid Receipt when paid */}
            {isPaidInFull && (
              <button
                onClick={() => setIsReceiptOpen(true)}
                className="w-full bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-black py-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 transition-all cursor-pointer"
              >
                <Receipt className="w-4 h-4" />
                View &amp; Print Paid Receipt
              </button>
            )}

            {/* Reset / Restart Demo Link */}
            <div className="pt-2 text-center">
              <button
                onClick={restartDemo}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-200 hover:border-rose-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart Interactive Demo</span>
              </button>
            </div>
          </div>
        </main>

        {/* Water Bottle Drawer */}
        {isCallingWater && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex flex-col justify-end p-2 animate-in fade-in">
            <div className="mx-auto max-w-sm w-full bg-white dark:bg-slate-900 border-t border-rose-100 dark:border-slate-800 rounded-t-3xl shadow-2xl px-4 pt-3 pb-6 animate-in slide-in-from-bottom duration-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 flex items-center justify-center shrink-0">
                    <Droplets className="w-5 h-5 text-sky-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-slate-900 dark:text-white">
                      Need a water bottle?
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      Table 1 · any charge is added to your bill
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCallingWater(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-all shrink-0 active:scale-90"
                  aria-label="Close Water Request"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={() => handleRequestService('water')}
                className="w-full py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white text-sm font-black transition-all cursor-pointer shadow-lg shadow-rose-600/30"
              >
                Call waiter with water
              </button>
            </div>
          </div>
        )}

        {/* Customer Online Payment Modal */}
        {isPayingOnline && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-sm w-full p-6 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Settle Order Online</h3>
                  <p className="text-xs text-slate-500">
                    Table 1 • Order #{demoOrder?.orderNumber || 'DEMO-101'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPayingOnline(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-all shrink-0 active:scale-90"
                  aria-label="Cancel Online Payment"
                  title="Cancel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-5 text-center">
                <span className="text-xs text-slate-500">Payable Amount</span>
                <div className="text-2xl font-black text-rose-600 mt-0.5">
                  ₹{(totalBillPaise / 100).toFixed(2)}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Total bill includes 5% GST
                </div>
              </div>

              <div className="space-y-3 mb-2">
                <button
                  onClick={handleSimulatePayOnline}
                  disabled={isProcessingPayment}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3.5 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 active:scale-98 transition-all cursor-pointer disabled:opacity-60"
                >
                  <CreditCard className="w-4 h-4" />
                  {isProcessingPayment ? 'Processing Instant Payment...' : 'Pay via Instant UPI / Card'}
                </button>

                <button
                  onClick={() => {
                    handleRequestService('bill');
                    setIsPayingOnline(false);
                  }}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-2xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <DollarSign className="w-4 h-4" />
                  Ask Waiter to Collect Cash at Table
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Receipt Modal */}
        <ReceiptModal
          isOpen={isReceiptOpen}
          onClose={() => setIsReceiptOpen(false)}
          receipt={receiptData}
        />
      </div>
    );
  }

  // 6. Stage: Menu Browsing (EXACT layout matching Menu.tsx)
  const filteredCategories = categories.map((cat) => ({
    ...cat,
    items: cat.items.filter((item) => {
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchDietary = dietaryFilter === 'all' ? true : item.dietary_type === dietaryFilter;
      return matchSearch && matchDietary;
    })
  })).filter((cat) => cat.items.length > 0);

  return (
    <div className="w-full h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col justify-between relative overflow-hidden select-none">
      {/* Top Header - EXACT layout from Menu.tsx */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200/80 dark:border-slate-800 shrink-0">
        <div className="px-3 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-rose-600 flex items-center justify-center font-black text-white text-xs shrink-0 shadow-sm">
              RS
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-xs leading-tight text-slate-900 dark:text-white truncate">
                Royal Spice Bistro
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Table 1
                </span>
                <span className="text-[10px] text-slate-400">• Fine Dining</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {demoOrder && (
              <button
                onClick={() => setWorkflowStage(demoOrder.status === 'completed' ? 'order_completed' : 'order_flying')}
                className="p-1.5 px-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-100 text-[10px] font-bold flex items-center gap-1 shadow-sm transition-all"
                title="View active order tracking"
              >
                <Utensils className="w-3 h-3 text-rose-500" />
                <span>Track Order</span>
              </button>
            )}
            {/* Call Staff Quick Action from Menu.tsx */}
            <button
              onClick={() => setIsCallingStaffModal(true)}
              className="p-1.5 px-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px] font-semibold flex items-center gap-1"
              title="Call staff / Request service"
            >
              <Bell className="w-3 h-3 text-amber-500" />
              <span>Call Staff</span>
            </button>
          </div>
        </div>

        {/* Search Bar & Dietary Filters (single compact row) from Menu.tsx */}
        <div className="px-3 pb-2 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search dishes, drinks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800/80 border-none rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:ring-1 focus:ring-rose-500"
            />
          </div>

          <div className="flex items-center gap-1 text-[11px] font-semibold shrink-0">
            <button
              onClick={() => setDietaryFilter('all')}
              className={`px-2 py-1 rounded-lg transition-all ${
                dietaryFilter === 'all'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setDietaryFilter('veg')}
              title="Pure Veg"
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all border ${
                dietaryFilter === 'veg'
                  ? 'bg-emerald-600 border-emerald-600'
                  : 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${dietaryFilter === 'veg' ? 'bg-white' : 'bg-emerald-500'}`} />
            </button>
            <button
              onClick={() => setDietaryFilter('non_veg')}
              title="Non-Veg"
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all border ${
                dietaryFilter === 'non_veg'
                  ? 'bg-rose-600 border-rose-600'
                  : 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/40'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${dietaryFilter === 'non_veg' ? 'bg-white' : 'bg-rose-500'}`} />
            </button>
          </div>
        </div>

        {/* Category Scroll Tabs from Menu.tsx */}
        <div className="px-3 flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none border-t border-slate-100 dark:border-slate-800/60 pt-1.5">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategoryId(cat.id);
                const el = document.getElementById(`cat_${cat.id}`);
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 transition-all ${
                activeCategoryId === cat.id
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </header>

      {/* Service Request Banner if triggered */}
      {serviceNotice && (
        <div className="bg-emerald-600 text-white text-[11px] font-bold py-1 px-3 text-center shadow-md animate-fade-in shrink-0">
          {serviceNotice}
        </div>
      )}

      {/* Menu Categories and CategoryRows from Menu.tsx */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 pb-28 lg:pb-12">
        {isLoadingMenu ? (
          <div className="text-center py-12 text-slate-400">
            <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs">Loading Royal Spice Dishes...</p>
          </div>
        ) : menuError ? (
          <div className="text-center py-8 text-rose-500 text-xs">
            {menuError}
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">No dishes match your filter</p>
            <p className="text-[11px] text-slate-400 mt-1">Try searching for Paneer, Dal, or clearing filters.</p>
          </div>
        ) : (
          filteredCategories.map((cat) => (
            <section
              key={cat.id}
              id={`cat_${cat.id}`}
              className="space-y-2.5 scroll-mt-28"
            >
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {cat.name}
                  </h2>
                  {cat.description && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">{cat.description}</p>
                  )}
                </div>
                <span className="text-[10px] font-semibold text-slate-400 shrink-0 ml-2">
                  {cat.items.length} {cat.items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <CategoryRow items={cat.items} onSelect={setSelectedItem} />
            </section>
          ))
        )}
      </div>

      {/* Floating Bottom Cart Pill from Menu.tsx - Always sticks to bottom on mobile layout & desktop mockup */}
      {cartCount > 0 && (
        <div className="fixed bottom-16 inset-x-0 z-30 p-2.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 lg:static lg:sticky lg:bottom-0 lg:z-20 shadow-xl shrink-0">
          <button
            onClick={() => setWorkflowStage('cart_view')}
            className="w-full py-3.5 sm:py-4 px-5 sm:px-6 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 active:scale-[0.98] text-white rounded-2xl font-black text-sm sm:text-base flex items-center justify-between shadow-xl shadow-rose-600/40 transition-all"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-white/20 text-white flex items-center justify-center text-xs font-black">
                {cartCount}
              </span>
              <span>View Order</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono font-black text-sm sm:text-base">
              <span>₹{grandTotalPaise / 100}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

      {/* Call Staff Quick Modal */}
      {isCallingStaffModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-t-3xl p-4 space-y-3 border-t border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="text-xs font-black text-slate-900 dark:text-white">Call Staff to Table 1</h3>
              <button
                type="button"
                onClick={() => setIsCallingStaffModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-all shrink-0 active:scale-90"
                aria-label="Close Call Staff"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleRequestService('water')}
                className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/40 text-center text-sky-700 dark:text-sky-300 hover:scale-105 transition-all"
              >
                <Droplets className="w-5 h-5 mx-auto mb-1 text-sky-500" />
                <span className="text-[11px] font-bold block">Water</span>
                <span className="text-[9px] text-slate-400">Bottle</span>
              </button>

              <button
                onClick={() => handleRequestService('waiter')}
                className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 text-center text-rose-700 dark:text-rose-300 hover:scale-105 transition-all"
              >
                <Bell className="w-5 h-5 mx-auto mb-1 text-rose-500" />
                <span className="text-[11px] font-bold block">Waiter</span>
                <span className="text-[9px] text-slate-400">Service</span>
              </button>

              <button
                onClick={() => handleRequestService('bill')}
                className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-center text-emerald-700 dark:text-emerald-300 hover:scale-105 transition-all"
              >
                <Receipt className="w-5 h-5 mx-auto mb-1 text-emerald-500" />
                <span className="text-[11px] font-bold block">Bill</span>
                <span className="text-[9px] text-slate-400">Settle</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customization Modal */}
      {selectedItem && (
        <DemoItemModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onAddToCart={(item, variant, modifiers) => {
            addToCart(item, variant, modifiers);
          }}
        />
      )}
    </div>
  );
};
