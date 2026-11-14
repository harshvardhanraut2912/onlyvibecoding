import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { MenuCategory, MenuItem, MenuItemVariant, MenuItemModifier, CartItem } from '../../types/index.js';
import { publicApi } from '../../services/api.js';
import { ROYAL_SPICE_DEFAULT_MENU } from './demoMenuData.js';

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

export function quantityToHindi(n: number): string {
  const map: Record<number, string> = {
    1: 'एक',
    2: 'दो',
    3: 'तीन',
    4: 'चार',
    5: 'पाँच',
    6: 'छह',
    7: 'सात',
    8: 'आठ',
    9: 'नौ',
    10: 'दस'
  };
  return map[n] || String(n);
}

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
  requestService: (type: 'water' | 'waiter' | 'bill', notes?: string) => void;

  // Kitchen State & Actions
  kitchenTickets: DemoKitchenTicket[];
  markTicketStatus: (ticketId: string, status: 'acknowledged' | 'preparing' | 'ready') => void;

  // Waiter State & Actions (Full production feature set)
  tables: DemoTable[];
  serviceRequests: DemoServiceRequest[];
  markOrderServed: (orderId: string) => void;
  resolveServiceRequest: (requestId: string) => void;
  serveWater: (requestId: string, pricePaise: number, quantity: number) => void;
  resetTable: (tableId: string) => void;
  addManualOrderToTable: (
    tableNumber: string,
    items: Array<{ menuItem: MenuItem; variant?: MenuItemVariant; modifiers: MenuItemModifier[]; quantity: number }>,
    notes?: string
  ) => void;
  settleTableBill: (tableNumber: string, paymentMethod: string) => void;
  addWaterBottleToTable: (tableNumber: string, pricePaise: number, quantity: number) => void;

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

  // Voice Announcement Helper (Hindi only). `source` = which screen the audio is "coming from"
  announceSpeech: (text: string, source?: DemoScreen) => void;

  // Which screens are currently playing audio (drives the speaker animation on tabs)
  audioPlaying: Record<DemoScreen, boolean>;

  // Smart hint (suggestion) shown to guide the demo viewer
  hint: DemoHint | null;
  dismissHint: () => void;
  // Waiter tells the context a table drawer is open (for the "mark as served" hint)
  setWaiterTableOpen: (open: boolean) => void;
}

export type DemoScreen = 'user' | 'kitchen' | 'waiter';
export interface DemoHint {
  id: 'start_cooking' | 'switch_tab' | 'mark_served';
  text: string;
  targetTab?: DemoScreen;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

// 10 Dining Tables matching actual Royal Spice Waiter Floor
const DEMO_TABLES_INIT: DemoTable[] = [
  { id: 'demo-t1', table_number: '1', qr_code_token: 'demo-t1-qr', capacity: 4, status: 'available' },
  { id: 'demo-t2', table_number: '2', qr_code_token: 'demo-t2-qr', capacity: 2, status: 'available' },
  { id: 'demo-t3', table_number: '3', qr_code_token: 'demo-t3-qr', capacity: 6, status: 'available' },
  { id: 'demo-t4', table_number: '4', qr_code_token: 'demo-t4-qr', capacity: 4, status: 'available' },
  { id: 'demo-t5', table_number: '5', qr_code_token: 'demo-t5-qr', capacity: 4, status: 'available' },
  { id: 'demo-t6', table_number: '6', qr_code_token: 'demo-t6-qr', capacity: 8, status: 'available' },
  { id: 'demo-t7', table_number: '7', qr_code_token: 'demo-t7-qr', capacity: 2, status: 'available' },
  { id: 'demo-t8', table_number: '8', qr_code_token: 'demo-t8-qr', capacity: 4, status: 'available' },
  { id: 'demo-t9', table_number: '9', qr_code_token: 'demo-t9-qr', capacity: 6, status: 'available' },
  { id: 'demo-t10', table_number: '10', qr_code_token: 'demo-t10-qr', capacity: 4, status: 'available' }
];

export const DemoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Menu State (Initialized with complete Royal Spice 7 Categories & 28 Dishes)
  const [categories, setCategories] = useState<MenuCategory[]>(ROYAL_SPICE_DEFAULT_MENU);
  const [isLoadingMenu, setIsLoadingMenu] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);

  // 2. Customer Cart
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // 3. Simulated Demo Order & Workflow
  const [demoOrder, setDemoOrder] = useState<DemoOrder | null>(null);
  const [workflowStage, setWorkflowStage] = useState<WorkflowStage>('qr_scan');

  // 4. Kitchen Tickets
  const [kitchenTickets, setKitchenTickets] = useState<DemoKitchenTicket[]>([]);

  // 5. Waiter Tables & Requests (10 tables)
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

  // Voice announcements: ALWAYS call the API (Aditya voice only). No client cache, no browser-voice fallback.
  const currentAudio = useRef<HTMLAudioElement | null>(null);
  const [audioPlaying, setAudioPlaying] = useState<Record<DemoScreen, boolean>>({ user: false, kitchen: false, waiter: false });
  const stopAllAudioFlags = () => setAudioPlaying({ user: false, kitchen: false, waiter: false });
  const announceSpeech = useCallback(async (text: string, source: DemoScreen = 'waiter') => {
    if (!text || typeof window === 'undefined') return;
    try {
      const res = await fetch('/api/v1/tts/demo-speak', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      if (!res.ok) {
        console.warn('TTS request failed with status:', res.status);
        return;
      }
      const data = await res.json();
      if (!data?.audio) return;
      if (currentAudio.current) {
        currentAudio.current.pause();
        currentAudio.current = null;
        stopAllAudioFlags();
      }

      // Convert base64 to Blob URL for instant reliable cross-browser playback
      let audioSrc = `data:${data.mime || 'audio/mpeg'};base64,${data.audio}`;
      try {
        const byteCharacters = atob(data.audio);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: data.mime || 'audio/mpeg' });
        audioSrc = URL.createObjectURL(blob);
      } catch {}

      const audio = new Audio(audioSrc);
      currentAudio.current = audio;
      const done = () => {
        if (currentAudio.current === audio) currentAudio.current = null;
        setAudioPlaying((prev) => ({ ...prev, [source]: false }));
      };
      audio.addEventListener('play', () => setAudioPlaying({ user: false, kitchen: false, waiter: false, [source]: true }));
      audio.addEventListener('ended', done);
      audio.addEventListener('pause', done);
      audio.addEventListener('error', done);
      await audio.play().catch((playErr) => {
        console.warn('Audio play was prevented by browser policy (requires user interaction first):', playErr);
      });
    } catch (err) {
      console.error('TTS announceSpeech error:', err);
    }
  }, []);

  // Fetch actual Royal Spice menu data (strictly read-only from existing public menu API with instant baseline)
  const fetchMenu = useCallback(async () => {
    try {
      const res = await publicApi.getMenu();
      if (res && Array.isArray(res.categories) && res.categories.length > 0) {
        setCategories(res.categories);
        return;
      }
      const directRes = await fetch('/api/v1/menu/public', {
        headers: { 'x-restaurant-slug': 'royalspice' }
      });
      if (directRes.ok) {
        const directData = await directRes.json();
        if (Array.isArray(directData.categories) && directData.categories.length > 0) {
          setCategories(directData.categories);
        }
      }
    } catch (err: any) {
      // Gracefully retain baseline Royal Spice menu (never blank)
      console.info('Using baseline Royal Spice Bistro menu for demo');
    }
  }, []);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  // Cart Calculations
  const cartCount = cartItems.reduce((acc, it) => acc + it.quantity, 0);
  const subtotalPaise = cartItems.reduce((acc, it) => acc + it.totalPricePaise, 0);
  const taxPaise = Math.round(subtotalPaise * 0.05); // 5% GST
  const packagingChargePaise = 0; // Dine-in has 0 packaging charge
  const grandTotalPaise = subtotalPaise + taxPaise + packagingChargePaise;

  // Cart Actions
  const addToCart = useCallback((item: MenuItem, variant?: MenuItemVariant, modifiers: MenuItemModifier[] = []) => {
    setCartItems((prev) => {
      const basePrice = variant ? variant.price_paise : item.base_price_paise;
      const modsPrice = modifiers.reduce((sum, m) => sum + (m.price_paise || 0), 0);
      const unitPricePaise = basePrice + modsPrice;

      const modKey = modifiers.map((m) => m.id).sort().join(',');
      const existingIdx = prev.findIndex(
        (ci) => ci.menuItem.id === item.id && ci.selectedVariant?.id === variant?.id && ci.selectedModifiers.map((m) => m.id).sort().join(',') === modKey
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        const ex = updated[existingIdx];
        const newQty = ex.quantity + 1;
        updated[existingIdx] = {
          ...ex,
          quantity: newQty,
          totalPricePaise: unitPricePaise * newQty
        };
        return updated;
      }

      const newCartItem: CartItem = {
        id: `demo-cart-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        menuItem: item,
        selectedVariant: variant,
        selectedModifiers: modifiers,
        quantity: 1,
        unitPricePaise,
        totalPricePaise: unitPricePaise
      };
      return [...prev, newCartItem];
    });
  }, []);

  const updateQuantity = useCallback((cartItemId: string, delta: number) => {
    setCartItems((prev) => {
      return prev
        .map((ci) => {
          if (ci.id === cartItemId) {
            const nextQty = ci.quantity + delta;
            if (nextQty <= 0) return null;
            return {
              ...ci,
              quantity: nextQty,
              totalPricePaise: ci.unitPricePaise * nextQty
            };
          }
          return ci;
        })
        .filter(Boolean) as CartItem[];
    });
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCartItems((prev) => prev.filter((ci) => ci.id !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  // Customer QR Scanning
  const completeQrScan = useCallback(() => {
    setWorkflowStage('menu_browsing');
  }, []);

  // Request Service (Water / Waiter / Bill)
  const requestService = useCallback((type: 'water' | 'waiter' | 'bill', notes?: string) => {
    const defaultNotes = 
      type === 'water' ? 'Water bottle requested at Table 1' :
      type === 'bill' ? 'Final bill requested at Table 1' : 'Guest called waiter to Table 1';

    const newReq: DemoServiceRequest = {
      id: `req-${Date.now()}`,
      table_id: 'demo-t1',
      table_number: '1',
      request_type: type,
      notes: notes || defaultNotes,
      status: 'pending',
      created_at: new Date().toISOString()
    };

    setServiceRequests((prev) => [newReq, ...prev]);
    setNotifications((prev) => ({ ...prev, waiter: true }));

    // Pure Hindi voice announcement once
    if (type === 'water') {
      announceSpeech('टेबल नंबर एक ने पानी की बोतल मंगवाई है।', 'waiter');
    } else if (type === 'bill') {
      announceSpeech('टेबल नंबर एक ने बिल मांगा है।', 'waiter');
    } else {
      announceSpeech('टेबल नंबर एक ने वेटर को बुलाया है।', 'waiter');
    }
  }, [announceSpeech]);

  // Customer Checkout & Payment
  const confirmDemoPayment = useCallback((customerName: string, phone: string, notes?: string) => {
    if (cartItems.length === 0) return;

    const orderNum = `DEMO-${Math.floor(100 + Math.random() * 900)}`;
    const newDemoOrder: DemoOrder = {
      id: `demo-order-${Date.now()}`,
      orderNumber: orderNum,
      roundNumber: 1,
      tableNumber: '1',
      tableId: 'demo-t1',
      orderType: 'dine_in',
      customerName: customerName || 'Harshvardhan',
      phone: phone || '9876543210',
      notes,
      status: 'placed',
      createdAt: new Date().toISOString(),
      items: cartItems.map((ci) => ({
        id: `demo-oi-${Date.now()}-${ci.id}`,
        menuItem: ci.menuItem,
        selectedVariant: ci.selectedVariant,
        selectedModifiers: ci.selectedModifiers,
        quantity: ci.quantity,
        unitPricePaise: ci.unitPricePaise,
        totalPricePaise: ci.totalPricePaise
      })),
      subtotalPaise,
      taxPaise,
      packagingChargePaise,
      grandTotalPaise,
      paidAt: new Date().toISOString(),
      paymentMethod: 'UPI / Demo Card',
      transactionReference: `UPI-TXN-${Date.now()}`
    };

    // Create Kitchen Ticket
    const newTicket: DemoKitchenTicket = {
      ticket_id: `k-ticket-${Date.now()}`,
      ticket_number: `K-${orderNum.replace('DEMO-', '')}`,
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

    // Flying card data - smoothly auto dismisses in 2.2 seconds
    const summary = cartItems.map((ci) => `${ci.quantity}x ${ci.menuItem.name}`).join(', ');
    setFlyingCardData({ orderNumber: newDemoOrder.orderNumber, itemsSummary: summary });

    setTimeout(() => {
      setFlyingCardData(null);
      setWorkflowStage((curr) => (curr === 'order_flying' ? 'kitchen_cooking' : curr));
    }, 2200);

    // Notification for Kitchen
    setNotifications((prev) => ({ ...prev, kitchen: true }));

    // Voice announcement in pure Hindi with Hindi numbers
    const hindiDishes = cartItems
      .map((ci) => `${quantityToHindi(ci.quantity)} ${ci.menuItem.name}`)
      .join(', ');
    const announcement = `टेबल नंबर एक से नया ऑर्डर आया है: ${hindiDishes}।`;
    announceSpeech(announcement, 'kitchen');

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

      setNotifications((prev) => ({ ...prev, waiter: true }));
      announceSpeech('टेबल नंबर एक का खाना तैयार है, वेटर कृपया खाना सर्व करें।', 'waiter');
    }
  }, [announceSpeech]);

  // Waiter Actions
  const markOrderServed = useCallback((orderId: string) => {
    setDemoOrder((prev) => (prev ? { ...prev, status: 'served' } : null));
    setWorkflowStage('order_completed');
    setServiceRequests((prev) => prev.filter((r) => r.table_number !== '1'));
    setNotifications((prev) => ({ ...prev, user: true }));
    announceSpeech('टेबल नंबर एक को खाना सर्व कर दिया गया है। धन्यवाद।', 'user');
  }, [announceSpeech]);

  const resolveServiceRequest = useCallback((requestId: string) => {
    setServiceRequests((prev) => prev.filter((r) => r.id !== requestId));
  }, []);

  // serveWater is defined after addWaterBottleToTable (see below) so that paid bottles hit the real bill

  const resetTable = useCallback((tableId: string) => {
    setTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, status: 'available', active_session_id: null, active_orders_count: 0 } : t))
    );
  }, []);

  // Waiter Manual POS Order Feature
  const addManualOrderToTable = useCallback(
    (
      tableNumber: string,
      items: Array<{ menuItem: MenuItem; variant?: MenuItemVariant; modifiers: MenuItemModifier[]; quantity: number }>,
      notes?: string
    ) => {
      if (items.length === 0) return;

      const orderNum = `DEMO-${Math.floor(100 + Math.random() * 900)}`;
      const subtotal = items.reduce((acc, it) => {
        const base = it.variant ? it.variant.price_paise : it.menuItem.base_price_paise;
        const mods = it.modifiers.reduce((s, m) => s + (m.price_paise || 0), 0);
        return acc + (base + mods) * it.quantity;
      }, 0);
      const tax = Math.round(subtotal * 0.05);
      const total = subtotal + tax;

      const newOrderItems: DemoOrderItem[] = items.map((it) => {
        const base = it.variant ? it.variant.price_paise : it.menuItem.base_price_paise;
        const mods = it.modifiers.reduce((s, m) => s + (m.price_paise || 0), 0);
        const unit = base + mods;
        return {
          id: `demo-oi-${Date.now()}-${Math.random()}`,
          menuItem: it.menuItem,
          selectedVariant: it.variant,
          selectedModifiers: it.modifiers,
          quantity: it.quantity,
          unitPricePaise: unit,
          totalPricePaise: unit * it.quantity
        };
      });

      const newOrder: DemoOrder = {
        id: `demo-order-${Date.now()}`,
        orderNumber: orderNum,
        roundNumber: demoOrder ? demoOrder.roundNumber + 1 : 1,
        tableNumber,
        tableId: `demo-t${tableNumber}`,
        orderType: 'dine_in',
        customerName: 'Guest (Table ' + tableNumber + ')',
        notes,
        status: 'accepted',
        createdAt: new Date().toISOString(),
        items: newOrderItems,
        subtotalPaise: subtotal,
        taxPaise: tax,
        packagingChargePaise: 0,
        grandTotalPaise: total,
        paymentMethod: 'Unpaid (Running Bill)',
        transactionReference: `POS-${Date.now()}`
      };

      const newTicket: DemoKitchenTicket = {
        ticket_id: `k-ticket-${Date.now()}`,
        ticket_number: `K-${orderNum.replace('DEMO-', '')}`,
        ticket_status: 'new',
        created_at: new Date().toISOString(),
        order_id: newOrder.id,
        order_number: newOrder.orderNumber,
        order_type: 'dine_in',
        order_notes: notes ? `[Waiter POS] ${notes}` : '[Waiter POS Order]',
        table_number: tableNumber,
        round_number: newOrder.roundNumber,
        items: items.map((it) => ({
          order_id: newOrder.id,
          name_snapshot: it.menuItem.name,
          variant_name_snapshot: it.variant?.name,
          quantity: it.quantity,
          image_url: it.menuItem.image_url,
          dietary_type: it.menuItem.dietary_type,
          modifiers: it.modifiers.map((m) => ({ name: m.name }))
        }))
      };

      setDemoOrder((prev) => {
        if (!prev) return newOrder;
        return {
          ...prev,
          roundNumber: prev.roundNumber + 1,
          items: [...prev.items, ...newOrderItems],
          subtotalPaise: prev.subtotalPaise + subtotal,
          taxPaise: prev.taxPaise + tax,
          grandTotalPaise: prev.grandTotalPaise + total
        };
      });

      setKitchenTickets((prev) => [newTicket, ...prev]);

      setTables((prev) =>
        prev.map((t) =>
          t.table_number === tableNumber
            ? { ...t, status: 'occupied', active_session_id: `session-t${tableNumber}`, active_orders_count: (t.active_orders_count || 0) + 1 }
            : t
        )
      );

      setNotifications((prev) => ({ ...prev, kitchen: true }));

      const spoken = items.map((i) => `${quantityToHindi(i.quantity)} ${i.menuItem.name}`).join(', ');
      announceSpeech(`टेबल नंबर ${quantityToHindi(Number(tableNumber) || 1)} से नया ऑर्डर आया है: ${spoken}।`, 'kitchen');
    },
    [demoOrder, announceSpeech]
  );

  // Settle Bill Feature
  const settleTableBill = useCallback(
    (tableNumber: string, paymentMethod: string) => {
      setTables((prev) =>
        prev.map((t) =>
          t.table_number === tableNumber
            ? { ...t, status: 'available', active_session_id: null, active_orders_count: 0 }
            : t
        )
      );

      if (tableNumber === '1') {
        setDemoOrder((prev) => (prev ? { ...prev, status: 'completed', paymentMethod } : null));
        setWorkflowStage('order_completed');
      }

      setServiceRequests((prev) => prev.filter((r) => r.table_number !== tableNumber));

      announceSpeech(`टेबल नंबर ${quantityToHindi(Number(tableNumber) || 1)} का बिल सेटल हो गया है। धन्यवाद।`, 'waiter');
    },
    [announceSpeech]
  );

  // Add water bottle directly
  const addWaterBottleToTable = useCallback(
    (tableNumber: string, pricePaise: number, quantity: number) => {
      const waterCost = pricePaise * quantity;
      const tax = Math.round(waterCost * 0.05);

      setDemoOrder((prev) => {
        if (!prev) return null;
        const waterItem: DemoOrderItem = {
          id: `demo-water-${Date.now()}`,
          menuItem: {
            id: 'item-water-bottle',
            category_id: 'cat-beverages',
            name: 'Packaged Drinking Water (1L)',
            description: 'Chilled mineral water bottle',
            base_price_paise: pricePaise,
            image_url: null,
            dietary_type: 'veg',
            preparation_time_minutes: 2,
            is_available: true,
            sort_order: 99
          },
          selectedModifiers: [],
          quantity,
          unitPricePaise: pricePaise,
          totalPricePaise: waterCost
        };

        return {
          ...prev,
          items: [...prev.items, waterItem],
          subtotalPaise: prev.subtotalPaise + waterCost,
          taxPaise: prev.taxPaise + tax,
          grandTotalPaise: prev.grandTotalPaise + waterCost + tax
        };
      });

      setServiceRequests((prev) => prev.filter((r) => !(r.table_number === tableNumber && r.request_type === 'water')));

      announceSpeech(`टेबल नंबर ${quantityToHindi(Number(tableNumber) || 1)} को पानी की बोतल सर्व कर दी गई है।`, 'waiter');
    },
    [announceSpeech]
  );

  // Serving a water request adds the bottle straight onto the running bill (money included)
  const serveWater = useCallback(
    (requestId: string, pricePaise: number, quantity: number) => {
      const req = serviceRequests.find((r) => r.id === requestId);
      const tableNumber = req?.table_number || '1';
      if (pricePaise > 0) {
        addWaterBottleToTable(tableNumber, pricePaise, quantity);
      } else {
        // Free bottle: no bill change, just resolve the request
        setServiceRequests((prev) => prev.filter((r) => r.id !== requestId));
        announceSpeech(`टेबल नंबर ${quantityToHindi(Number(tableNumber) || 1)} को पानी की बोतल सर्व कर दी गई है।`, 'waiter');
      }
      // Make sure any pending water request for that table is cleared
      setServiceRequests((prev) => prev.filter((r) => r.id !== requestId));
    },
    [serviceRequests, addWaterBottleToTable, announceSpeech]
  );

  // ---------- Smart hints ----------
  const [hint, setHint] = useState<DemoHint | null>(null);
  const [dismissedHints, setDismissedHints] = useState<Record<string, boolean>>({});
  const [waiterTableOpen, setWaiterTableOpen] = useState(false);
  const dismissHint = useCallback(() => {
    setHint((h) => {
      if (h) setDismissedHints((d) => ({ ...d, [h.id]: true }));
      return null;
    });
  }, []);

  // (a) Kitchen: ticket is sitting at "new" for 10s -> suggest "Start Cooking"
  const hasNewTicket = kitchenTickets.some((t) => t.ticket_status === 'new');
  useEffect(() => {
    if (!hasNewTicket || dismissedHints.start_cooking) return;
    const timer = setTimeout(() => {
      setHint({ id: 'start_cooking', text: 'Tap “Start Cooking” on the ticket to begin preparing the order.', targetTab: 'kitchen' });
    }, 10000);
    return () => {
      clearTimeout(timer);
      setHint((h) => (h?.id === 'start_cooking' ? null : h));
    };
  }, [hasNewTicket, kitchenTickets.length, dismissedHints.start_cooking]);

  // (b) User placed order but stayed on the user screen for 10s -> suggest switching tab
  const stage = workflowStage;
  useEffect(() => {
    if (stage !== 'kitchen_cooking' && stage !== 'order_flying') return;
    if (mobileTab !== 'user' || dismissedHints.switch_tab) return;
    const timer = setTimeout(() => {
      setHint({ id: 'switch_tab', text: 'Order placed! Switch to the Kitchen screen or Waiter screen to see what happens next.', targetTab: 'kitchen' });
    }, 10000);
    return () => {
      clearTimeout(timer);
      setHint((h) => (h?.id === 'switch_tab' ? null : h));
    };
  }, [stage, mobileTab, dismissedHints.switch_tab]);

  // (c) Food ready & a table drawer is open but not served for 10s -> suggest "Mark as Served"
  useEffect(() => {
    if (stage !== 'waiter_serving' || !waiterTableOpen || dismissedHints.mark_served) return;
    const timer = setTimeout(() => {
      setHint({ id: 'mark_served', text: 'Food is ready! Tap “Deliver & Mark Served” to finish the order.', targetTab: 'waiter' });
    }, 10000);
    return () => {
      clearTimeout(timer);
      setHint((h) => (h?.id === 'mark_served' ? null : h));
    };
  }, [stage, waiterTableOpen, dismissedHints.mark_served]);

  // Clear hints as soon as the action is done / tab changed
  useEffect(() => {
    setHint((h) => {
      if (!h) return h;
      if (h.id === 'switch_tab' && mobileTab !== 'user') return null;
      if (h.id === 'start_cooking' && !hasNewTicket) return null;
      if (h.id === 'mark_served' && stage !== 'waiter_serving') return null;
      return h;
    });
  }, [mobileTab, hasNewTicket, stage]);

  // Complete restart of in-memory demo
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
    setHint(null);
    setDismissedHints({});
    setWaiterTableOpen(false);
    setAudioPlaying({ user: false, kitchen: false, waiter: false });
    if (currentAudio.current) {
      currentAudio.current.pause();
      currentAudio.current = null;
    }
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
        requestService,
        kitchenTickets,
        markTicketStatus,
        tables,
        serviceRequests,
        markOrderServed,
        resolveServiceRequest,
        serveWater,
        resetTable,
        addManualOrderToTable,
        settleTableBill,
        addWaterBottleToTable,
        flyingCardData,
        setFlyingCardData,
        notifications,
        clearNotification,
        mobileTab,
        setMobileTab,
        desktopTab,
        setDesktopTab,
        restartDemo,
        announceSpeech,
        audioPlaying,
        hint,
        dismissHint,
        setWaiterTableOpen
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
