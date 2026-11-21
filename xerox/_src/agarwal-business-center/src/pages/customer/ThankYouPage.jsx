import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CheckCircle2, Star, ArrowRight } from 'lucide-react';
import { clientConfig } from '../../client.config.js';
import { useDemoStore } from '../../store/demoStore.jsx';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent!'];

export default function ThankYouPage() {
  const [params] = useSearchParams();
  const { orders } = useDemoStore();
  const orderId = params.get('order');
  const order = orders.find((o) => o.id === orderId);
  const token = order?.token || params.get('token') || '—';

  const [hover, setHover] = useState(0);
  const [rating, setRating] = useState(0);

  useEffect(() => {
    try {
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.4 } });
    } catch {}
  }, []);

  const rate = (n) => {
    setRating(n);
    // Short pause so the customer sees their stars, then open the Google review page
    setTimeout(() => {
      window.open(clientConfig.googleReviewUrl, '_blank', 'noopener,noreferrer');
    }, 700);
  };

  const shown = hover || rating;

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-[#DCEBFF] via-[#EAF2FF] to-[#F5F8FD] flex flex-col items-center justify-center px-5 py-8 font-sans text-slate-900 text-center">
      <img
        src={clientConfig.logo}
        alt={clientConfig.name}
        className="w-14 h-14 object-contain rounded-2xl bg-white border border-slate-200 p-1 shadow-sm mb-4"
      />

      <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm">
        <CheckCircle2 className="w-8 h-8" />
      </div>
      <p className="mt-3 text-[11px] font-bold text-emerald-600 uppercase tracking-widest">Payment Successful</p>
      <h1 className="text-2xl font-black mt-1">Thank you!</h1>
      <p className="text-xs text-slate-500 mt-1 max-w-xs">
        Your order is with {clientConfig.name}. Please quote this token at the counter.
      </p>

      {/* Token in the middle */}
      <div className="mt-6 w-full max-w-xs p-5 rounded-3xl bg-gradient-to-r from-brand-d to-brand text-white shadow-xl">
        <span className="text-[11px] uppercase tracking-wider text-sky-200 font-bold">Your Ticket Number</span>
        <div className="text-5xl font-black tracking-widest mt-1">{token}</div>
        <span className="text-[10px] text-sky-100">Estimated pickup: ~3 minutes</span>
      </div>

      {/* Rating */}
      <div className="mt-8">
        <p className="text-sm font-bold text-slate-800">Rate us on Google</p>
        <div className="flex items-center justify-center gap-1.5 mt-2" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              onMouseEnter={() => setHover(n)}
              onClick={() => rate(n)}
              className="p-1 active:scale-90 transition-transform"
            >
              <Star
                className={`w-9 h-9 transition-colors ${
                  n <= shown ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                }`}
              />
            </button>
          ))}
        </div>
        <p className="h-4 mt-1 text-xs font-semibold text-amber-600">
          {rating ? `${LABELS[rating]} — opening Google…` : LABELS[hover]}
        </p>
        {rating > 0 && (
          <a
            href={clientConfig.googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-1 text-[11px] text-brand font-semibold underline"
          >
            Didn’t open? Tap here
          </a>
        )}
      </div>

      <div className="mt-8 w-full max-w-xs space-y-2">
        {order && (
          <Link
            to={`/customer/order?order=${order.id}`}
            className="w-full py-3 rounded-2xl bg-white border border-slate-200 text-brand-d font-bold text-xs flex items-center justify-center gap-2"
          >
            <span>Track Order Live Status</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
        <Link to="/customer" className="block py-2 text-xs font-semibold text-slate-500 hover:text-slate-800">
          Print Another Document
        </Link>
      </div>
    </div>
  );
}
