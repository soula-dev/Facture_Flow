import React from 'react';
import { Trash2, Plus, Minus, Lock } from 'lucide-react';
import { CartItem } from '@/types';

interface CartItemRowProps {
  item: CartItem;
  isSelected: boolean;
  onSelect: (productId: string) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onPriceOverride: (productId: string, currentPrice: number) => void;
  formatCurrency: (amount: number) => string;
  isCashier: boolean;
  unitPriceOverrideLabel: string;
  qtyAvailableLabel: string;
}

export const CartItemRow = React.memo(function CartItemRow({
  item,
  isSelected,
  onSelect,
  onUpdateQuantity,
  onRemove,
  onPriceOverride,
  formatCurrency,
  isCashier,
  unitPriceOverrideLabel,
  qtyAvailableLabel,
}: CartItemRowProps) {
  const isOverMax = item.quantity >= item.product.quantitySellable;

  return (
    <div
      onClick={() => onSelect(item.product.id)}
      className={`p-3 rounded-2xl border transition-all cursor-pointer ${
        isSelected
          ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-500 ring-2 ring-indigo-500/30 shadow-md'
          : 'bg-zinc-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700/60 hover:border-zinc-300 dark:hover:border-zinc-600'
      } flex flex-col gap-2`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
              {item.product.name}
            </p>
            {isSelected && (
              <span className="text-[9px] px-1.5 py-0.2 rounded font-mono font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 shrink-0">
                Active [+/-]
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] font-mono text-zinc-400">
              {qtyAvailableLabel}: {item.product.quantitySellable}
            </span>
            {item.isPriceOverridden && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30">
                {unitPriceOverrideLabel}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(item.product.id);
          }}
          className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-rose-500 rounded-lg transition"
          aria-label="Remove item"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Price and Quantity Stepper */}
      <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-200 dark:border-zinc-700/40">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPriceOverride(item.product.id, item.unitPrice);
          }}
          title={unitPriceOverrideLabel}
          className="font-mono font-bold text-zinc-800 dark:text-zinc-200 hover:text-indigo-500 flex items-center gap-1 min-h-[44px] px-1"
        >
          <span>{formatCurrency(item.unitPrice)}</span>
          {isCashier && <Lock className="w-3 h-3 text-zinc-400" />}
        </button>

        {/* Touch-Friendly Quantity Stepper (min-h-[44px]) */}
        <div
          className="flex items-center gap-1 bg-zinc-200/70 dark:bg-zinc-900 p-1 rounded-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.product.id, -1)}
            className="w-9 h-9 min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center hover:bg-zinc-300 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition"
            aria-label="Decrease quantity"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="font-mono font-bold text-xs px-2 min-w-[28px] text-center text-zinc-900 dark:text-zinc-100">
            {item.quantity}
          </span>
          <button
            type="button"
            disabled={isOverMax}
            onClick={() => onUpdateQuantity(item.product.id, 1)}
            className="w-9 h-9 min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center hover:bg-zinc-300 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 disabled:opacity-30 transition"
            aria-label="Increase quantity"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
});
