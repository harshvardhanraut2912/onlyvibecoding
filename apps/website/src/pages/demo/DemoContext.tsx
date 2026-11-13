import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { MenuCategory, MenuItem, MenuItemVariant, MenuItemModifier, CartItem } from '../../types/index.js';
import { publicApi } from '../../services/api.js';

export interface DemoOrderItem {
  id: string;
  menuItem: MenuItem;
  selectedVariant?: MenuItemVariant;
  selectedModifiers: MenuItemModifier[];
  quantity: number;
  unitPricePaise: number;
  totalPricePaise: number;
}

export interface DemoOrder {
  id: string;
  orderNumber: string;
  roundNumber: number;
  tableNumber: string;
  tableId: string;
  orderType: 'dine_in' | 'takeaway';
  customerName?: string;
  phone?: string;
  notes?: string;
  status: 'placed' | 'accepted' | 'preparing' | 'ready' | 'served' | 'completed';
  createdAt: string;
  items: DemoOrderItem[];
  subtotalPaise: number;
  taxPaise: number;
  packagingChargePaise: number;
  grandTotalPaise: number;
  paidAt?: string;
  paymentMethod: string;
  transactionReference: string;
}

export interface DemoKitchenTicket {
  ticket_id: string;
  ticket_number: string;
  ticket_status: 'new' | 'acknowledged' | 'preparing' | 'ready';
  created_at: string;
  acknowledged_at?: string;
  ready_at?: string;
  order_id: string;
  order_number: string;
  order_type: 'dine_in' | 'takeaway';
  order_notes?: string;
  table_number: string;
  round_number: number;
  items: Array<{
    order_id: string;
    name_snapshot: string;
    variant_name_snapshot?: string;
    quantity: number;
    image_url?: string | null;
    dietary_type?: string;
    modifiers: Array<{ name: string }>;
  }>;
}

export interface DemoServiceRequest {
  id: string;
  table_id: string;
  table_number: string;
  table_session_id?: string;
  order_id?: string;
  request_type: 'water' | 'cutlery' | 'bill' | 'waiter' | 'service';
  notes?: string;
  status: 'pending' | 'resolved';
  created_at: string;
  resolved_at?: string;
}

export interface DemoTable {
  id: string;
  table_number: string;
  qr_code_token: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved';
  active_session_id?: string | null;
  active_orders_count?: number;
  pending_requests_count?: number;
}

export type WorkflowStage = 
  | 'qr_scan'
  | 'menu_browsing'
  | 'cart_view'
  | 'checkout'
  | 'order_flying'
  | 'kitchen_cooking'
  | 'waiter_serving'
  | 'order_completed';

interface DemoContextType {
  // Menu Data (Read-only from Royal Spice)
  categories: MenuCategory[];
  isLoadingMenu: boolean;
  menuError: string | null;
  fetchMenu: () => Promise<void>;

  // Customer Cart & Selection
  cartItems: CartItem[];
  addToCart: (item: MenuItem, variant?: MenuItemVariant, modifiers?: MenuItemModifier[]) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  cartCount: number;
  subtotalPaise: number;
  taxPaise: number;
  packagingChargePaise: number;
  grandTotalPaise: number;

  // Active Simulated Customer Order
  demoOrder: DemoOrder | null;
  workflowStage: WorkflowStage;
  setWorkflowStage: (stage: WorkflowStage) => void;

  // Customer Actions
  completeQrScan: () => void;
  confirmDemoPayment: (customerName: string, phone: string, notes?: string) => void;

  // Kitchen State & Actions
  kitchenTickets: DemoKitchenTicket[];
  markTicketStatus: (ticketId: string, status: 'acknowledged' | 'preparing' | 'ready') => void;

  // Waiter State & Actions
  tables: DemoTable[];
  serviceRequests: DemoServiceRequest[];
  markOrderServed: (orderId: string) => void;
  resolveServiceRequest: (requestId: string) => void;
  serveWater: (requestId: string, pricePaise: number, quantity: number) => void;
  resetTable: (tableId: string) => void;

  // Flying Card Animation
  flyingCardData: { orderNumber: string; itemsSummary: string } | null;
  setFlyingCardData: (data: { orderNumber: string; itemsSummary: string } | null) => void;

  // Notifications (Pink dots)
  notifications: { user: boolean; kitchen: boolean; waiter: boolean };
  clearNotification: (tab: 'user' | 'kitchen' | 'waiter') => void;

  // Active Tabs
  mobileTab: 'user' | 'kitchen' | 'waiter';
  setMobileTab: (tab: 'user' | 'kitchen' | 'waiter') => void;
  desktopTab: 'kitchen' | 'waiter';
  setDesktopTab: (tab: 'kitchen' | 'waiter') => void;

  // Reset entire in-memory demo
  restartDemo: () => void;

  // Voice Announcement Helper
  announceSpeech: (text: string) => void;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

const DEMO_TABLES_INIT: DemoTable[] = [
  { id: 'demo-t1', table_number: '1', qr_code_token: 'demo-t1-qr', capacity: 4, status: 'available' },
  { id: 'demo-t2', table_number: '2', qr_code_token: 'demo-t2-qr', capacity: 2, status: 'available' },
  { id: 'demo-t3', table_number: '3', qr_code_token: 'demo-t3-qr', capacity: 6, status: 'available' },
  { id: 'demo-t4', table_number: '4', qr_code_token: 'demo-t4-qr', capacity: 4, status: 'available' },
  { id: 'demo-t5', table_number: '5', qr_code_token: 'demo-t5-qr', capacity: 4, status: 'available' }
];

export const DemoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Menu State
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);
  const [menuError, setMenuError] = useState<string | null>(null);

  // 2. Customer Cart
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // 3. Simulated Demo Order & Workflow
  const [demoOrder, setDemoOrder] = useState<DemoOrder | null>(null);
  const [workflowStage, setWorkflowStage] = useState<WorkflowStage>('qr_scan');

  // 4. Kitchen Tickets
  const [kitchenTickets, setKitchenTickets] = useState<DemoKitchenTicket[]>([]);

  // 5. Waiter Tables & Requests
  const [tables, setTables] = useState<DemoTable[]>(DEMO_TABLES_INIT);
  const [serviceRequests, setServiceRequests] = useState<DemoServiceRequest[]>([]);

  // 6. Flying Card Animation State
  const [flyingCardData, setFlyingCardData] = useState<{ orderNumber: string; itemsSummary: string } | null>(null);

  // 7. Notification Dots (pink)
  const [notifications, setNotifications] = useState({ user: false, kitchen: false, waiter: false });

  // 8. View Navigation
  const [mobileTab, setMobileTabState] = useState<'user' | 'kitchen' | 'waiter'>('user');
  const [desktopTab, setDesktopTab] = useState<'kitchen' | 'waiter'>('kitchen');

  const setMobileTab = useCallback((tab: 'user' | 'kitchen' | 'waiter') => {
    setMobileTabState(tab);
    setNotifications((prev) => ({ ...prev, [tab]: false }));
  }, []);

  const clearNotification = useCallback((tab: 'user' | 'kitchen' | 'waiter') => {
    setNotifications((prev) => ({ ...prev, [tab]: false }));
  }, []);

  // Voice announcement adapter (Non-mutating Sarvam AI with local fallback)
  const audioCache = useRef<Map<string, string>>(new Map());
  const announceSpeech = useCallback(async (text: string) => {
    if (!text || typeof window === 'undefined') return;

    // 1. Check in-memory demo audio cache
    const cached = audioCache.current.get(text);
    if (cached) {
      try {
        const audio = new Audio(`data:audio/wav;base64,${cached}`);
        audio.play().catch(() => {});
        return;
      } catch {}
    }

    // 2. Try non-mutating demo-speak endpoint (Safe, never modifies production DB)
    try {
      const res = await fetch('/api/v1/tts/demo-speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.audio) {
          audioCache.current.set(text, data.audio);
          const audio = new Audio(`data:${data.mime || 'audio/wav'};base64,${data.audio}`);
          audio.play().catch(() => {});
          return;
        }
      }
    } catch {}

    // 3. Graceful browser Web Speech API fallback
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.lang = 'hi-IN';
        window.speechSynthesis.speak(utterance);
      } catch {}
    }
  }, []);

  // Fetch actual Royal Spice menu data (strictly read-only from existing public menu API)
  const fetchMenu = useCallback(async () => {
    setIsLoadingMenu(true);
    setMenuError(null);
    try {
      const res = await publicApi.getMenu();
      if (res && Array.isArray(res.categories) && res.categories.length > 0) {
        setCategories(res.categories);
      } else {
        // Fallback with royalspice query param if default tenant context is not set
        const directRes = await fetch('/api/v1/menu/public', {
          headers: { 'x-restaurant-slug': 'royalspice' }
        });
        const directData = await directRes.json();
        setCategories(directData.categories || []);
      }
    } catch (err: any) {
      console.warn('Menu fetch failed, trying royalspice slug override:', err);
      try {
        const directRes = await fetch('/api/v1/menu/public', {
          headers: { 'x-restaurant-slug': 'royalspice' }
        });
        const directData = await directRes.json();
        setCategories(directData.categories || []);
      } catch (e: any) {
        setMenuError('Failed to load Royal Spice menu. Please check your network connection.');
      }
    } finally {
      setIsLoadingMenu(false);
    }
  }, []);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  // Cart Management
  const addToCart = useCallback((item: MenuItem, variant?: MenuItemVariant, modifiers: MenuItemModifier[] = []) => {
    setCartItems((prev) => {
      const modKey = modifiers.map((m) => m.id).sort().join(',');
      const cartItemId = `${item.id}_${variant?.id || 'none'}_${modKey}`;
      const existing = prev.find((ci) => ci.id === cartItemId);

      const basePrice = variant ? variant.price_paise : item.base_price_paise;
      const modsPrice = modifiers.reduce((acc, m) => acc + m.price_paise, 0);
      const unitPrice = basePrice + modsPrice;

      if (existing) {
        return prev.map((ci) =>
          ci.id === cartItemId
            ? { ...ci, quantity: ci.quantity + 1, totalPricePaise: (ci.quantity + 1) * ci.unitPricePaise }
            : ci
        );
      }

      const newItem: CartItem = {
        id: cartItemId,
        menuItem: item,
        selectedVariant: variant,
        selectedModifiers: modifiers,
        quantity: 1,
        unitPricePaise: unitPrice,
        totalPricePaise: unitPrice
      };
      return [...prev, newItem];
    });
  }, []);

  const updateQuantity = useCallback((cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((ci) => {
          if (ci.id !== cartItemId) return ci;
          const newQty = ci.quantity + delta;
          if (newQty <= 0) return null;
          return {
            ...ci,
            quantity: newQty,
            totalPricePaise: newQty * ci.unitPricePaise
          };
        })
        .filter(Boolean) as CartItem[]
    );
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCartItems((prev) => prev.filter((ci) => ci.id !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  // Cart Calculations
  const cartCount = cartItems.reduce((acc, ci) => acc + ci.quantity, 0);
  const subtotalPaise = cartItems.reduce((acc, ci) => acc + ci.totalPricePaise, 0);
  const taxPaise = Math.round(subtotalPaise * 0.05); // 5% GST
  const packagingChargePaise = 0;
  const grandTotalPaise = subtotalPaise + taxPaise + packagingChargePaise;

  // Step 1: Complete QR scan
  const completeQrScan = useCallback(() => {
    setWorkflowStage('menu_browsing');
  }, []);

  // Step 4: Confirm simulated payment
  const confirmDemoPayment = useCallback((customerName: string, phone: string, notes?: string) => {
    if (cartItems.length === 0) return;

    const orderNum = `#DEMO-${Math.floor(100 + Math.random() * 900)}`;
    const newDemoOrder: DemoOrder = {
      id: `demo-order-${Date.now()}`,
      orderNumber: orderNum,
      roundNumber: 1,
      tableNumber: '1',
      tableId: 'demo-t1',
      orderType: 'dine_in',
      customerName: customerName || 'Demo Guest',
      phone: phone || '+91 9876543210',
      notes,
      status: 'placed',
      createdAt: new Date().toISOString(),
      items: cartItems.map((ci) => ({ ...ci })),
      subtotalPaise,
      taxPaise,
      packagingChargePaise,
      grandTotalPaise,
      paidAt: new Date().toISOString(),
      paymentMethod: 'UPI / Demo Pay',
      transactionReference: `DEMO-TXN-${Date.now().toString().slice(-6)}`
    };

    // Create Kitchen Ticket
    const newTicket: DemoKitchenTicket = {
      ticket_id: `k-ticket-${Date.now()}`,
      ticket_number: `K-${orderNum.replace('#DEMO-', '')}`,
      ticket_status: 'new',
      created_at: new Date().toISOString(),
      order_id: newDemoOrder.id,
      order_number: newDemoOrder.orderNumber,
      order_type: 'dine_in',
      order_notes: notes,
      table_number: '1',
      round_number: 1,
      items: cartItems.map((ci) => ({
        order_id: newDemoOrder.id,
        name_snapshot: ci.menuItem.name,
        variant_name_snapshot: ci.selectedVariant?.name,
        quantity: ci.quantity,
        image_url: ci.menuItem.image_url,
        dietary_type: ci.menuItem.dietary_type,
        modifiers: ci.selectedModifiers.map((m) => ({ name: m.name }))
      }))
    };

    // Update table status to occupied
    setTables((prev) =>
      prev.map((t) =>
        t.table_number === '1'
          ? { ...t, status: 'occupied', active_session_id: 'demo-session-1', active_orders_count: 1 }
          : t
      )
    );

    setDemoOrder(newDemoOrder);
    setKitchenTickets([newTicket]);
    setWorkflowStage('order_flying');

    // Flying card data
    const summary = cartItems.map((ci) => `${ci.quantity}x ${ci.menuItem.name}`).join(', ');
    setFlyingCardData({ orderNumber: newDemoOrder.orderNumber, itemsSummary: summary });

    // Notification for Kitchen
    setNotifications((prev) => ({ ...prev, kitchen: true }));

    // Voice announcement for incoming order
    const announcement = `नया ऑर्डर! Table number 1 पर ${summary}.`;
    announceSpeech(announcement);

    // Clear cart
    clearCart();
  }, [cartItems, subtotalPaise, taxPaise, packagingChargePaise, grandTotalPaise, clearCart, announceSpeech]);

  // Kitchen Actions
  const markTicketStatus = useCallback((ticketId: string, status: 'acknowledged' | 'preparing' | 'ready') => {
    setKitchenTickets((prev) =>
      status === 'ready'
        ? prev.filter((t) => t.ticket_id !== ticketId)
        : prev.map((t) => (t.ticket_id === ticketId ? { ...t, ticket_status: status } : t))
    );

    setDemoOrder((prev) => {
      if (!prev) return null;
      const newStatus = status === 'ready' ? 'ready' : status === 'preparing' ? 'preparing' : 'accepted';
      return { ...prev, status: newStatus };
    });

    if (status === 'preparing') {
      setWorkflowStage('kitchen_cooking');
    } else if (status === 'ready') {
      setWorkflowStage('waiter_serving');
      // Generate a Waiter Service Request for Table 1
      const newReq: DemoServiceRequest = {
        id: `req-${Date.now()}`,
        table_id: 'demo-t1',
        table_number: '1',
        request_type: 'service',
        notes: 'Dishes are freshly cooked & ready to serve!',
        status: 'pending',
        created_at: new Date().toISOString()
      };
      setServiceRequests((prev) => [newReq, ...prev]);

      // Notify Waiter tab with pink dot
      setNotifications((prev) => ({ ...prev, waiter: true }));

      // Voice announcement for waiter service
      announceSpeech('Table number 1 का ऑर्डर तैयार है, कृपया सर्व करें!');
    }
  }, [announceSpeech]);

  // Waiter Actions
  const markOrderServed = useCallback((orderId: string) => {
    setDemoOrder((prev) => (prev ? { ...prev, status: 'served' } : null));
    setWorkflowStage('order_completed');

    // Resolve any service requests for Table 1
    setServiceRequests((prev) => prev.filter((r) => r.table_number !== '1'));

    // Notify User tab that their meal is served & bill is ready
    setNotifications((prev) => ({ ...prev, user: true }));

    // Voice announcement
    announceSpeech('Table number 1 को भोजन सर्व कर दिया गया है। धन्यवाद!');
  }, [announceSpeech]);

  const resolveServiceRequest = useCallback((requestId: string) => {
    setServiceRequests((prev) => prev.filter((r) => r.id !== requestId));
  }, []);

  const serveWater = useCallback((requestId: string, _pricePaise: number, _quantity: number) => {
    setServiceRequests((prev) => prev.filter((r) => r.id !== requestId));
  }, []);

  const resetTable = useCallback((tableId: string) => {
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? { ...t, status: 'available', active_session_id: null, active_orders_count: 0, pending_requests_count: 0 }
          : t
      )
    );
  }, []);

  // Complete Reset of the Demo
  const restartDemo = useCallback(() => {
    setCartItems([]);
    setDemoOrder(null);
    setWorkflowStage('qr_scan');
    setKitchenTickets([]);
    setTables(DEMO_TABLES_INIT);
    setServiceRequests([]);
    setFlyingCardData(null);
    setNotifications({ user: false, kitchen: false, waiter: false });
    setMobileTabState('user');
    setDesktopTab('kitchen');
  }, []);

  return (
    <DemoContext.Provider
      value={{
        categories,
        isLoadingMenu,
        menuError,
        fetchMenu,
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
        completeQrScan,
        confirmDemoPayment,
        kitchenTickets,
        markTicketStatus,
        tables,
        serviceRequests,
        markOrderServed,
        resolveServiceRequest,
        serveWater,
        resetTable,
        flyingCardData,
        setFlyingCardData,
        notifications,
        clearNotification,
        mobileTab,
        setMobileTab,
        desktopTab,
        setDesktopTab,
        restartDemo,
        announceSpeech
      }}
    >
      {children}
    </DemoContext.Provider>
  );
};

export const useDemo = () => {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error('useDemo must be used within a DemoProvider');
  }
  return context;
};
