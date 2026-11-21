import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  Clock, 
  Printer, 
  Download, 
  ArrowLeft, 
  FileText, 
  Check, 
  MapPin, 
  Phone,
  Sparkles,
  Share2
} from 'lucide-react';
import { clientConfig } from '../../client.config.js';
import { useDemoStore } from '../../store/demoStore.jsx';

export default function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order');
  const { orders } = useDemoStore();

  const order = orders.find(o => o.id === orderId) || orders[0];

  // Auto-advancing timeline simulation
  const [simulatedStage, setSimulatedStage] = useState(() => {
    if (!order) return 3;
    if (order.status === 'completed') return 4;
    if (order.status === 'printing') return 3;
    if (order.status === 'ready_to_print') return 2;
    return 1;
  });

  useEffect(() => {
    if (simulatedStage < 4) {
      const timer = setTimeout(() => {
        setSimulatedStage(s => Math.min(4, s + 1));
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [simulatedStage]);

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-3">
          <p className="text-sm font-bold text-slate-700">No active print order found.</p>
          <Link to="/customer" className="inline-block px-4 py-2 bg-brand text-white rounded-xl text-xs font-bold">
            Create New Print Order
          </Link>
        </div>
      </div>
    );
  }

  const steps = [
    { num: 1, title: 'Order Received', desc: 'Validated in counter queue', icon: CheckCircle2 },
    { num: 2, title: 'Print File Prepared', desc: 'Duplex & grid rasterized', icon: FileText },
    { num: 3, title: 'Printing on Machine', desc: order.assignedPrinter || 'Commercial Xerox Unit', icon: Printer },
    { num: 4, title: 'Ready for Pickup', desc: 'Available at shop counter', icon: Check }
  ];

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-900 pb-20 font-sans selection:bg-brand selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link
            to="/customer"
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-semibold flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>New Order</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <img
            src={clientConfig.logo}
            alt={clientConfig.name}
            className="w-7 h-7 object-contain rounded-md"
          />
          <span className="font-extrabold text-xs text-slate-900">{clientConfig.name}</span>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-[500px] w-full mx-auto p-4 sm:p-6 space-y-4">
        {/* Token Card */}
        <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md text-center space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-28 h-28 bg-brand/5 rounded-full blur-xl pointer-events-none" />

          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>{simulatedStage === 4 ? 'Ready for Handover' : 'Printing in Progress'}</span>
          </div>

          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">
              Pickup Token Number
            </span>
            <div className="text-5xl font-black text-brand-d font-mono tracking-widest mt-1">
              {order.token}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Customer: <strong>{order.customerName}</strong> ({order.customerPhone})
            </p>
          </div>

          {/* Quick Counter Info */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-brand" />
            <span className="truncate">{clientConfig.contact.address}</span>
          </div>
        </section>

        {/* Live Timeline */}
        <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900">Printing Status Timeline</h3>
            <span className="text-[11px] text-slate-400">Live Auto-Update</span>
          </div>

          <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {steps.map((st) => {
              const isDone = simulatedStage >= st.num;
              const isCurrent = simulatedStage === st.num;
              const Icon = st.icon;

              return (
                <div key={st.num} className="relative flex items-start gap-3">
                  <div
                    className={`absolute -left-6 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isDone
                        ? 'bg-brand text-white shadow-sm ring-2 ring-brand-l'
                        : isCurrent
                        ? 'bg-amber-500 text-white animate-pulse'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {isDone ? <Check className="w-3.5 h-3.5" /> : st.num}
                  </div>

                  <div>
                    <h4 className={`text-xs font-bold leading-tight ${isCurrent ? 'text-brand-d font-black' : isDone ? 'text-slate-900' : 'text-slate-400'}`}>
                      {st.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">{st.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Order Details & Receipt */}
        <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3.5 text-xs text-slate-600">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900">Document Receipt</h3>
            <span className="font-mono text-emerald-600 font-bold uppercase">PAID · {order.paymentMethod}</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span>File Name:</span>
              <span className="font-bold text-slate-900 truncate max-w-[200px]">{order.fileName}</span>
            </div>
            <div className="flex justify-between">
              <span>Color & Paper:</span>
              <span className="font-medium text-slate-800">
                {order.settings.colorMode === 'color' ? 'Full Colour' : 'Black & White'} · {order.settings.paperSize.toUpperCase()} ({order.settings.paperType})
              </span>
            </div>
            <div className="flex justify-between">
              <span>Sides & Layout:</span>
              <span className="font-medium text-slate-800">
                {order.settings.sides === 'duplex' ? 'Duplex (Two-Sided)' : 'Single-Sided'} · {order.settings.pagesPerSheet || 1} per sheet
              </span>
            </div>
            <div className="flex justify-between">
              <span>Copies:</span>
              <span className="font-bold text-slate-900">{order.settings.copies || 1}</span>
            </div>
            {order.settings.binding !== 'none' && (
              <div className="flex justify-between">
                <span>Binding:</span>
                <span className="font-bold text-brand-d capitalize">{order.settings.binding}</span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-sm text-slate-900">
              <span>Total Amount Paid:</span>
              <span className="text-brand-d font-mono text-base">₹{order.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 font-bold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-brand" />
              <span>Print Slip</span>
            </button>
            <Link
              to="/customer"
              className="flex-1 py-2.5 rounded-xl bg-brand text-white font-bold flex items-center justify-center gap-1.5 hover:bg-brand-d transition-colors"
            >
              <span>Order Again</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
