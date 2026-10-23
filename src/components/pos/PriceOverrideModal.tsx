import React, { useState, useEffect } from 'react';
import { Tag, X, Check } from 'lucide-react';

interface PriceOverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPrice: number;
  productName?: string;
  currency: string;
  onConfirm: (newPrice: number) => void;
}

export function PriceOverrideModal({
  isOpen,
  onClose,
  currentPrice,
  productName,
  currency,
  onConfirm,
}: PriceOverrideModalProps) {
  const [priceInput, setPriceInput] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setPriceInput(currentPrice.toString());
    }
  }, [isOpen, currentPrice]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(priceInput);
    if (!isNaN(val) && val >= 0) {
      onConfirm(val);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative z-50 w-full max-w-sm bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Unit Price Override
              </h3>
              <p className="text-[11px] text-zinc-400 truncate max-w-[200px]">
                {productName || 'Modify item unit price'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 rounded-xl"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
              New Unit Price ({currency})
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0"
                required
                autoFocus
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="w-full px-3.5 py-3 font-mono font-bold text-base bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
              <span className="absolute end-3.5 top-3.5 text-xs font-mono font-bold text-zinc-400">
                {currency}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Apply Price
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
