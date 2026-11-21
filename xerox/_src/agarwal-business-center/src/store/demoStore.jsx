/**
 * Agarwal Business Center — Demo Store & Cross-Tab Live Sync
 * In-browser simulated backend powered by localStorage + BroadcastChannel.
 */

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { INITIAL_ORDERS, INITIAL_PRINTERS, INITIAL_CUSTOMERS, INITIAL_ANALYTICS, makeDemoOrder } from '../data/mock.js';
import { clientConfig } from '../client.config.js';

const DemoStoreContext = createContext(null);

const STORAGE_PREFIX = 'agarwal-demo-v2:';

function getStored(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setStored(key, value) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {}
}

export const DemoStoreProvider = ({ children }) => {
  // 1. Orders Queue
  const [orders, setOrders] = useState(() => getStored('orders', INITIAL_ORDERS));

  // 2. Printer Fleet
  const [printers, setPrinters] = useState(() => getStored('printers', INITIAL_PRINTERS));

  // 3. Pricing Configuration (editable in Services & Pricing)
  const [pricing, setPricing] = useState(() => getStored('pricing', clientConfig.pricing));

  // 4. Shop Services
  const [services, setServices] = useState(() => getStored('services', clientConfig.services));

  // 5. Customers
  const [customers, setCustomers] = useState(() => getStored('customers', INITIAL_CUSTOMERS));

  // 6. Queue State
  const [isQueuePaused, setIsQueuePaused] = useState(() => getStored('queue_paused', false));

  // 7. Auto-Print toggle
  const [autoPrintEnabled, setAutoPrintEnabled] = useState(() => getStored('auto_print', true));

  // 8. Cross-tab Notification Flash
  const [liveToast, setLiveToast] = useState(null);

  // Broadcast channel for instantaneous cross-tab messaging
  const channelRef = useRef(null);

  useEffect(() => {
    try {
      if ('BroadcastChannel' in window) {
        const bc = new BroadcastChannel('agarwal-xerox-sync');
        channelRef.current = bc;
        bc.onmessage = (event) => {
          const { type, payload } = event.data || {};
          if (type === 'SYNC_ALL') {
            setOrders(getStored('orders', INITIAL_ORDERS));
            setPrinters(getStored('printers', INITIAL_PRINTERS));
            setPricing(getStored('pricing', clientConfig.pricing));
          } else if (type === 'ORDER_CREATED') {
            setOrders((prev) => [payload, ...prev.filter(o => o.id !== payload.id)]);
            setLiveToast({
              message: `New Order #${payload.token} received from ${payload.customerName}!`,
              orderId: payload.id
            });
          } else if (type === 'ORDER_UPDATED') {
            setOrders((prev) => prev.map(o => o.id === payload.id ? { ...o, ...payload } : o));
          }
        };
      }
    } catch {}

    const handleStorage = (e) => {
      if (e.key && e.key.startsWith(STORAGE_PREFIX)) {
        setOrders(getStored('orders', INITIAL_ORDERS));
        setPrinters(getStored('printers', INITIAL_PRINTERS));
        setPricing(getStored('pricing', clientConfig.pricing));
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      if (channelRef.current) channelRef.current.close();
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Sync to localStorage
  useEffect(() => {
    setStored('orders', orders);
  }, [orders]);

  useEffect(() => {
    setStored('printers', printers);
  }, [printers]);

  useEffect(() => {
    setStored('pricing', pricing);
  }, [pricing]);

  useEffect(() => {
    setStored('queue_paused', isQueuePaused);
  }, [isQueuePaused]);

  useEffect(() => {
    setStored('auto_print', autoPrintEnabled);
  }, [autoPrintEnabled]);

  const broadcast = useCallback((type, payload) => {
    if (channelRef.current) {
      try {
        channelRef.current.postMessage({ type, payload });
      } catch {}
    }
  }, []);

  // Create a new customer order
  const createOrder = useCallback((orderData) => {
    const nextTokenNum = orders.reduce((m, o) => Math.max(m, parseInt(String(o.token).replace(/\D/g, ''), 10) || 0), 100) + 1;
    const newOrder = {
      id: 'ord-' + Date.now().toString(36),
      token: 'A-' + nextTokenNum,
      customerName: orderData.customerName || 'Walk-in Guest',
      customerPhone: orderData.customerPhone || '+91 98XXX XXXXX',
      fileName: orderData.fileName || 'Document.pdf',
      fileType: orderData.fileType || 'pdf',
      fileSizeMb: orderData.fileSizeMb || 1.5,
      pageCount: orderData.pageCount || 1,
      settings: orderData.settings,
      totalAmount: orderData.totalAmount,
      paymentStatus: 'paid',
      paymentMethod: orderData.paymentMethod || 'UPI',
      status: 'queued',
      createdAt: new Date().toISOString(),
      assignedPrinter: orderData.settings.colorMode === 'color' ? 'Epson EcoTank L3250' : 'Canon imageRUNNER 2625'
    };

    setOrders((prev) => [newOrder, ...prev]);
    broadcast('ORDER_CREATED', newOrder);

    // If auto-print is on, start simulated automatic lifecycle
    if (autoPrintEnabled && !isQueuePaused) {
      setTimeout(() => {
        updateOrderStatus(newOrder.id, 'ready_to_print');
      }, 2500);
      setTimeout(() => {
        updateOrderStatus(newOrder.id, 'printing');
      }, 6000);
      setTimeout(() => {
        updateOrderStatus(newOrder.id, 'completed');
      }, 12000);
    }

    return newOrder;
  }, [orders.length, autoPrintEnabled, isQueuePaused, broadcast]);

  // Update order status (manual or automated)
  const updateOrderStatus = useCallback((orderId, status, details = {}) => {
    setOrders((prev) => {
      const next = prev.map((o) => (o.id === orderId ? { ...o, status, statusSince: Date.now(), ...details } : o));
      const target = next.find((o) => o.id === orderId);
      if (target) broadcast('ORDER_UPDATED', target);
      return next;
    });
  }, [broadcast]);

  // Update printer mode or status
  const updatePrinter = useCallback((printerId, patch) => {
    setPrinters((prev) => prev.map((p) => (p.id === printerId ? { ...p, ...patch } : p)));
    broadcast('SYNC_ALL');
  }, [broadcast]);

  // Update editable pricing tokens
  const updatePriceToken = useCallback((key, value) => {
    setPricing((prev) => {
      const next = { ...prev, [key]: Number(value) };
      broadcast('SYNC_ALL');
      return next;
    });
  }, [broadcast]);

  // ---- Live simulation: orders keep arriving, printing and completing ----
  const simCounter = useRef(200);
  const simTick = useCallback(() => {
    setOrders((prev) => {
      const now = Date.now();
      let next = prev.map((o) => ({ ...o }));
      const paused = getStored('queue_paused', false);

      const printingCount = () => next.filter((o) => o.status === 'printing').length;
      const maxParallel = printers.filter((p) => p.mode !== 'inactive').length || 4;

      next.forEach((o) => {
        const age = now - (o.statusSince || now);
        if (o.status === 'printing' && age > (o.printDuration || 9000)) {
          o.status = 'completed'; o.statusSince = now;
        } else if (o.status === 'ready_to_print' && !paused && age > 2500 && printingCount() < maxParallel) {
          o.status = 'printing'; o.statusSince = now;
          o.printDuration = 7000 + Math.floor(Math.random() * 8000);
        } else if (o.status === 'queued' && !paused && age > 3500 + (o.id.length % 3) * 1000) {
          o.status = 'ready_to_print'; o.statusSince = now;
          if (!o.assignedPrinter) {
            o.assignedPrinter = o.settings?.colorMode === 'color'
              ? (Math.random() > 0.5 ? 'Epson EcoTank L3250' : 'Canon PIXMA G3010')
              : (Math.random() > 0.5 ? 'Canon imageRUNNER 2625' : 'HP LaserJet Pro MFP 4104');
          }
        }
      });

      // New walk-in / online order arrives
      const waiting = next.filter((o) => o.status === 'queued' || o.status === 'ready_to_print').length;
      if (!paused && waiting < 8 && Math.random() < 0.45) {
        simCounter.current += 1;
        const maxTok = next.reduce((m, o) => Math.max(m, parseInt(String(o.token).replace(/\D/g, ''), 10) || 0), 100);
        const o = makeDemoOrder(Math.floor(Math.random() * 60), 'queued', 0);
        o.id = 'ord-sim-' + simCounter.current + '-' + now.toString(36);
        o.token = 'A-' + (maxTok + 1);
        o.statusSince = now;
        next = [o, ...next];
      }

      // keep list manageable
      if (next.length > 45) {
        const done = next.filter((o) => o.status === 'completed' || o.status === 'failed');
        const drop = new Set(done.slice(-(next.length - 45)).map((o) => o.id));
        next = next.filter((o) => !drop.has(o.id));
      }
      return next;
    });
  }, [printers]);

  // Keep printer cards in sync with the live jobs
  useEffect(() => {
    setPrinters((prev) => {
      const printingNow = orders.filter((o) => o.status === 'printing');
      let changed = false;
      const used = new Set();
      const next = prev.map((p) => {
        const job = printingNow.find((o) => o.assignedPrinter === p.name && !used.has(o.id));
        if (job) used.add(job.id);
        const status = job ? 'printing' : (p.status === 'offline' ? 'offline' : 'ready');
        const currentJob = job ? `${job.token} · ${job.fileName}` : null;
        if (status !== p.status || currentJob !== p.currentJob) changed = true;
        return { ...p, status, currentJob };
      });
      return changed ? next : prev;
    });
  }, [orders]);

  // Reset entire demo to seed state
  const resetDemoData = useCallback(() => {
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith(STORAGE_PREFIX)) localStorage.removeItem(k);
      });
    } catch {}
    setOrders(INITIAL_ORDERS.map((o) => ({ ...o, statusSince: Date.now() })));
    setPrinters(INITIAL_PRINTERS);
    setPricing(clientConfig.pricing);
    setServices(clientConfig.services);
    setCustomers(INITIAL_CUSTOMERS);
    setIsQueuePaused(false);
    setAutoPrintEnabled(true);
    broadcast('SYNC_ALL');
  }, [broadcast]);

  return (
    <DemoStoreContext.Provider
      value={{
        orders,
        printers,
        pricing,
        services,
        customers,
        analytics: {
          ...INITIAL_ANALYTICS,
          todayOrders: INITIAL_ANALYTICS.todayOrders + orders.filter((o) => o.status === 'completed').length,
          todayRevenue: INITIAL_ANALYTICS.todayRevenue + orders.filter((o) => o.status === 'completed').reduce((a, o) => a + (o.totalAmount || 0), 0),
          pagesPrintedToday: INITIAL_ANALYTICS.pagesPrintedToday + orders.filter((o) => o.status === 'completed').reduce((a, o) => a + (o.pageCount || 1) * (o.settings?.copies || 1), 0)
        },
        isQueuePaused,
        setIsQueuePaused,
        autoPrintEnabled,
        setAutoPrintEnabled,
        createOrder,
        updateOrderStatus,
        updatePrinter,
        updatePriceToken,
        resetDemoData,
        simTick,
        liveToast,
        clearLiveToast: () => setLiveToast(null)
      }}
    >
      {children}
    </DemoStoreContext.Provider>
  );
};

export const useDemoStore = () => {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) throw new Error('useDemoStore must be used within DemoStoreProvider');
  return ctx;
};
