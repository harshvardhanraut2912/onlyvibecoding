import React, { useState } from 'react';
import { X, Plus, Minus, Sparkles } from 'lucide-react';
import { MenuItem, MenuItemVariant, MenuItemModifier } from '../../types/index.js';

interface DemoItemModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (item: MenuItem, variant?: MenuItemVariant, modifiers?: MenuItemModifier[]) => void;
}

export const DemoItemModal: React.FC<DemoItemModalProps> = ({ item, onClose, onAddToCart }) => {
  if (!item) return null;

  const [selectedVariant, setSelectedVariant] = useState<MenuItemVariant | undefined>(
    item.variants && item.variants.length > 0 ? item.variants[0] : undefined
  );

  const [selectedModifiers, setSelectedModifiers] = useState<Record<string, MenuItemModifier>>(() => {
    const initial: Record<string, MenuItemModifier> = {};
    if (item.modifier_groups) {
      for (const group of item.modifier_groups) {
        if (group.is_required && group.modifiers && group.modifiers.length > 0) {
          initial[group.id] = group.modifiers[0];
        }
      }
    }
    return initial;
  });

  const [quantity, setQuantity] = useState(1);

  // Compute live price
  const basePrice = selectedVariant ? selectedVariant.price_paise : item.base_price_paise;
  const modsPrice = Object.values(selectedModifiers).reduce((sum, m) => sum + (m.price_paise || 0), 0);
  const unitPricePaise = basePrice + modsPrice;
  const totalPricePaise = unitPricePaise * quantity;

  const handleModifierToggle = (groupId: string, modifier: MenuItemModifier, isRadio: boolean) => {
    if (isRadio) {
      setSelectedModifiers((prev) => ({ ...prev, [groupId]: modifier }));
    } else {
      setSelectedModifiers((prev) => {
        const copy = { ...prev };
        if (copy[modifier.id]) {
          delete copy[modifier.id];
        } else {
          copy[modifier.id] = modifier;
        }
        return copy;
      });
    }
  };

  const handleAdd = () => {
    for (let i = 0; i < quantity; i++) {
      onAddToCart(item, selectedVariant, Object.values(selectedModifiers));
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[85vh] flex flex-col border border-slate-200 dark:border-slate-800">
        {/* Header Image */}
        <div className="relative h-44 sm:h-48 bg-slate-100 dark:bg-slate-800 shrink-0">
          {item.image_url ? (
            <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
              {item.name}
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 z-30 w-9 h-9 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center transition-all shadow-xl active:scale-90 border border-white/20"
            aria-label="Close Dish Customization"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
            <span
              className={`w-2 h-2 rounded-full ${
                item.dietary_type === 'non_veg' ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
            />
            {item.dietary_type === 'non_veg' ? 'Non-Veg' : 'Pure Veg'}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
              {item.name}
            </h3>
            {item.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {item.description}
              </p>
            )}
          </div>

          {/* Variants */}
          {item.variants && item.variants.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>Select Portion / Size</span>
                <span className="text-[10px] text-rose-500 lowercase font-medium">required</span>
              </label>
              <div className="space-y-1.5">
                {item.variants.map((variant) => (
                  <label
                    key={variant.id}
                    className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                      selectedVariant?.id === variant.id
                        ? 'border-rose-500 bg-rose-500/5 text-rose-600 dark:text-rose-400 font-semibold'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="variant"
                        checked={selectedVariant?.id === variant.id}
                        onChange={() => setSelectedVariant(variant)}
                        className="text-rose-600 focus:ring-rose-500 h-4 w-4"
                      />
                      <span className="text-xs">{variant.name}</span>
                    </div>
                    <span className="text-xs font-mono font-bold">₹{variant.price_paise / 100}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Modifier Groups */}
          {item.modifier_groups &&
            item.modifier_groups.map((group) => {
              const isRadio = group.min_selection === 1 && group.max_selection === 1;
              return (
                <div key={group.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      {group.name}
                    </label>
                    <span className="text-[10px] text-slate-400">
                      {group.is_required ? 'Required' : 'Optional'}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {group.modifiers.map((modifier) => {
                      const isSelected = isRadio
                        ? selectedModifiers[group.id]?.id === modifier.id
                        : !!selectedModifiers[modifier.id];

                      return (
                        <label
                          key={modifier.id}
                          className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                            isSelected
                              ? 'border-rose-500 bg-rose-500/5 text-rose-600 dark:text-rose-400 font-semibold'
                              : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type={isRadio ? 'radio' : 'checkbox'}
                              name={group.id}
                              checked={isSelected}
                              onChange={() => handleModifierToggle(group.id, modifier, isRadio)}
                              className="text-rose-600 focus:ring-rose-500 rounded h-4 w-4"
                            />
                            <span className="text-xs">{modifier.name}</span>
                          </div>
                          {modifier.price_paise > 0 && (
                            <span className="text-xs font-mono font-medium text-slate-500">
                              +₹{modifier.price_paise / 100}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center gap-3">
          {/* Quantity */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1 shadow-sm">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-6 text-center text-xs font-bold text-slate-800 dark:text-white">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Add to Cart button */}
          <button
            onClick={handleAdd}
            className="flex-1 py-3.5 sm:py-4 px-5 bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white rounded-2xl font-bold text-sm sm:text-base flex items-center justify-between shadow-xl shadow-rose-900/30 transition-all"
          >
            <span>Add to Order</span>
            <span className="font-mono font-black text-sm sm:text-base">₹{totalPricePaise / 100}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
