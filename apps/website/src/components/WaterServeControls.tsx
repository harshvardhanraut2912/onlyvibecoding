import React, { useState } from 'react';
import { Droplets, Minus, Plus } from 'lucide-react';

export const WATER_PRICE_OPTIONS: Array<{ label: string; paise: number }> = [
  { label: 'Free', paise: 0 },
  { label: '\u20b915', paise: 1500 },
  { label: '\u20b920', paise: 2000 }
];

/** Waiter picks Free / 15 / 20 rupees (and quantity), then adds the bottle. Paid bottles go on the bill automatically. */
export const WaterServeControls: React.FC<{
  onServe: (pricePaise: number, quantity: number) => void;
  compact?: boolean;
}> = ({ onServe, compact }) => {
  const [price, setPrice] = useState<number>(1500);
  const [qty, setQty] = useState(1);

  return (
    <div className={`rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50 ${compact ? 'p-2' : 'p-3'} space-y-2`} style={{ fontFamily: 'ui-sans-serif, system-ui, sans-serif' }}>
      <div className="flex items-center justify-between gap-2">
        <div className="grid grid-cols-3 gap-1 flex-1">
          {WATER_PRICE_OPTIONS.map((o) => (
            <button
              key={o.paise}
              type="button"
              onClick={() => setPrice(o.paise)}
              className={`py-1.5 rounded-lg text-xs font-black transition-colors ${
                price === o.paise
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 shrink-0">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-6 h-6 flex items-center justify-center text-slate-600 dark:text-slate-300">
            <Minus className="w-3 h-3" />
          </button>
          <span className="w-4 text-center text-xs font-black text-slate-900 dark:text-white">{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))} className="w-6 h-6 flex items-center justify-center text-slate-600 dark:text-slate-300">
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onServe(price, qty)}
        className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 active:scale-[0.98] text-white text-sm font-black flex items-center justify-center gap-2 transition-all"
      >
        <Droplets className="w-4 h-4" />
        {price > 0 ? `Add Water Bottle \u20b9${(price * qty) / 100}` : 'Give Water Bottle (Free)'}
      </button>
    </div>
  );
};
