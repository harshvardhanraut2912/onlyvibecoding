import React from 'react';

export const GRID_TEMPLATES = [
  { id: '1x1', name: '1×1', sub: 'Standard', cols: 1, rows: 1 },
  { id: '1x2', name: '1×2', sub: 'Side-by-side', cols: 1, rows: 2 },
  { id: '2x1', name: '2×1', sub: 'Stacked', cols: 2, rows: 1 },
  { id: '2x2', name: '2×2', sub: '4 slots', cols: 2, rows: 2 },
  { id: '3x2', name: '3×2', sub: '6 slots', cols: 3, rows: 2 },
  { id: '2x3', name: '2×3', sub: '6 slots', cols: 2, rows: 3 },
  { id: '3x3', name: '3×3', sub: '9 slots', cols: 3, rows: 3 },
  { id: '4x4', name: '4×4', sub: '16 slots', cols: 4, rows: 4 }
];

export function GridTemplatePicker({ value = '1x1', onChange }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>Pages Per Sheet Grid Layout</span>
        <span className="text-[11px] text-brand font-medium">Scroll horizontally →</span>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x">
        {GRID_TEMPLATES.map((tpl) => {
          const isSelected = value === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              className={`snap-start shrink-0 w-20 p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-center ${
                isSelected
                  ? 'border-brand bg-brand-l/60 text-brand-d shadow-sm ring-1 ring-brand'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-brand/40'
              }`}
              onClick={() => onChange(tpl.id, tpl.cols * tpl.rows)}
            >
              {/* Mini Sheet Visual Preview */}
              <div
                className="w-8 h-11 bg-white border border-slate-300 rounded p-0.5 grid gap-0.5 shadow-xs"
                style={{
                  gridTemplateColumns: `repeat(${tpl.cols}, 1fr)`,
                  gridTemplateRows: `repeat(${tpl.rows}, 1fr)`
                }}
              >
                {Array.from({ length: tpl.cols * tpl.rows }).map((_, i) => (
                  <div
                    key={i}
                    className={`rounded-[1px] transition-colors ${
                      isSelected ? 'bg-brand' : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-xs leading-none">{tpl.name}</span>
              <span className="text-[9.5px] text-slate-400 leading-none">{tpl.sub}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
