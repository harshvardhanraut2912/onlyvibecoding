import React, { useState, useEffect } from 'react';
import { 
  ChefHat, 
  Clock, 
  Flame, 
  BellRing, 
  CheckCircle2, 
  Volume2, 
  VolumeX, 
  Utensils, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useDemo } from './DemoContext.js';

export const DemoKitchenView: React.FC = () => {
  const { kitchenTickets, markTicketStatus, announceSpeech } = useDemo();
  const [filter, setFilter] = useState<'all' | 'new' | 'preparing'>('all');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(15);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatElapsed = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSec = sec % 60;
    return `${mins}:${remainingSec < 10 ? '0' : ''}${remainingSec}`;
  };

  const newCount = kitchenTickets.filter((t) => t.ticket_status === 'new').length;
  const preparingCount = kitchenTickets.filter((t) => t.ticket_status === 'preparing').length;

  const visibleTickets = kitchenTickets.filter((t) => {
    if (filter === 'new') return t.ticket_status === 'new';
    if (filter === 'preparing') return t.ticket_status === 'preparing';
    return true;
  });

  const handleStartCooking = (ticketId: string) => {
    markTicketStatus(ticketId, 'preparing');
    if (soundEnabled) {
      announceSpeech('Chef started cooking order for Table 1');
    }
  };

  const handleMarkReady = (ticketId: string) => {
    markTicketStatus(ticketId, 'ready');
    if (soundEnabled) {
      announceSpeech('Order for Table 1 is ready. Floor waiter please serve to table.');
    }
  };

  return (
    <div className="w-full h-full min-h-[580px] bg-slate-950 text-slate-100 flex flex-col justify-between p-4 sm:p-6 overflow-y-auto">
      {/* KDS Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-black">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-white">Kitchen Display System (KDS)</h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                Live Station
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Station: Main Hot Kitchen • Royal Spice Bistro
            </p>
          </div>
        </div>

        {/* Filters and Sound toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                filter === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              All ({kitchenTickets.length})
            </button>
            <button
              onClick={() => setFilter('new')}
              className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                filter === 'new' ? 'bg-amber-500/20 text-amber-400 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              New ({newCount})
            </button>
            <button
              onClick={() => setFilter('preparing')}
              className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                filter === 'preparing' ? 'bg-indigo-500/20 text-indigo-400 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Cooking ({preparingCount})
            </button>
          </div>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border transition-colors ${
              soundEnabled
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
            title={soundEnabled ? 'Sarvam AI Voice Audio Enabled' : 'Muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Ticket Area */}
      <div className="flex-1 py-6">
        {kitchenTickets.length === 0 ? (
          <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-800/80 rounded-3xl bg-slate-900/20">
            <div className="w-16 h-16 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mb-3 shadow-inner">
              <Utensils className="w-8 h-8 opacity-40" />
            </div>
            <h3 className="text-sm font-bold text-slate-300">No Active Kitchen Tickets</h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Add food items from the Customer Phone on the left and complete checkout. A physical-style kitchen ticket will print here in real time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
            {visibleTickets.map((ticket) => {
              const isNew = ticket.ticket_status === 'new';
              const isPreparing = ticket.ticket_status === 'preparing';

              return (
                <div
                  key={ticket.ticket_id}
                  className="relative group transition-all duration-300 hover:-translate-y-1"
                >
                  {/* Binder Clip Graphic */}
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 w-12 h-6 bg-slate-700 rounded-md border border-slate-600 shadow-md flex items-center justify-center">
                    <div className="w-6 h-1.5 bg-slate-900 rounded-full" />
                  </div>

                  {/* Bill Container */}
                  <div className="bg-[#fffdf8] text-slate-950 rounded-2xl shadow-2xl border-t-4 border-amber-500 overflow-hidden font-sans">
                    {/* Bill Header */}
                    <div className="p-4 bg-[#fcf9ee] border-b border-dashed border-slate-300">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                            Ticket #{ticket.ticket_number}
                          </span>
                          <h4 className="text-lg font-black text-slate-900 leading-none mt-0.5">
                            Table {ticket.table_number}
                          </h4>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
                            isNew
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          }`}
                        >
                          {isNew ? <BellRing className="w-3 h-3" /> : <Flame className="w-3 h-3 text-indigo-600" />}
                          {isNew ? 'New Order' : 'In Preparation'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs font-mono text-slate-500 mt-2 pt-2 border-t border-slate-200/60">
                        <span className="flex items-center gap-1 font-bold">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {formatElapsed(elapsedSeconds)}
                        </span>
                        <span className="font-semibold text-slate-600 uppercase text-[10px]">
                          {ticket.order_type === 'dine_in' ? 'Dine-In' : 'Takeaway'} • Round {ticket.round_number}
                        </span>
                      </div>

                      {ticket.order_notes && (
                        <div className="mt-2 p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold">
                          Note: {ticket.order_notes}
                        </div>
                      )}
                    </div>

                    {/* Order Items List */}
                    <div className="p-4 space-y-2.5 max-h-60 overflow-y-auto">
                      {ticket.items.map((item, idx) => (
                        <div key={idx} className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2 last:border-none last:pb-0">
                          <div className="flex items-start gap-2">
                            <span className="w-5 h-5 rounded-md bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                              {item.quantity}
                            </span>
                            <div>
                              <p className="text-xs font-black text-slate-900 leading-tight">
                                {item.name_snapshot}
                              </p>
                              {item.variant_name_snapshot && (
                                <p className="text-[10px] text-slate-500 font-medium">
                                  {item.variant_name_snapshot}
                                </p>
                              )}
                              {item.modifiers && item.modifiers.length > 0 && (
                                <p className="text-[10px] text-slate-400">
                                  +{item.modifiers.map((m) => m.name).join(', ')}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Action Footer */}
                    <div className="p-3 bg-slate-50 border-t border-slate-200">
                      {isNew ? (
                        <button
                          onClick={() => handleStartCooking(ticket.ticket_id)}
                          className="w-full py-2.5 px-3 bg-amber-500 hover:bg-amber-600 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all"
                        >
                          <Flame className="w-4 h-4" />
                          <span>Start Cooking</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleMarkReady(ticket.ticket_id)}
                          className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Mark Food Ready to Serve</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-800 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span>⚡ Synchronized in-memory with Customer Phone &amp; Waiter Floor</span>
        <span className="font-mono text-[11px] text-slate-400">
          Status: {kitchenTickets.length} active ticket(s)
        </span>
      </div>
    </div>
  );
};
