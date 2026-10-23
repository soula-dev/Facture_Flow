import React from 'react';
import { Search, ScanBarcode, CheckCircle2, AlertCircle } from 'lucide-react';
import { Product, Category } from '@/types';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (catId: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenScanner: () => void;
  onAddToCart: (product: Product) => void;
  formatCurrency: (amount: number) => string;
  successToast: string | null;
  errorMessage: string | null;
  isLoading?: boolean;
  t: any;
}

export function ProductGrid({
  products,
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onOpenScanner,
  onAddToCart,
  formatCurrency,
  successToast,
  errorMessage,
  isLoading = false,
  t,
}: ProductGridProps) {
  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3 sm:p-5 overflow-hidden shadow-sm">
      {/* Top Controls: Search & Barcode Trigger */}
      <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute start-3.5 top-3.5" />
          <input
            id="pos-barcode-search"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={`${t.pos.searchScan} (Press F4)`}
            className="w-full ps-10 pe-9 py-2.5 min-h-[44px] bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-xs text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-indigo-500 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute end-2.5 top-2.5 p-1 min-h-[32px] min-w-[32px] flex items-center justify-center text-xs text-zinc-400 hover:text-zinc-200"
            >
              ✕
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenScanner}
          className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 min-h-[44px] bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/30 transition shrink-0"
          title="Scan with Camera or Barcode Gun"
        >
          <ScanBarcode className="w-4 h-4" />
          <span className="hidden sm:inline">{t.inventory.barcode}</span>
        </button>
      </div>

      {/* Categories Chips with touch-friendly min-h-[44px] */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-2 scrollbar-none shrink-0 -mx-1 px-1">
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`px-3.5 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center ${
            selectedCategory === 'all'
              ? 'bg-indigo-600 text-white shadow'
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
          }`}
        >
          {t.pos.allProducts} ({products.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`px-3.5 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center ${
              selectedCategory === cat.id
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Global Hardware Scanner Banner / Toast Notification */}
      {successToast && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 shrink-0 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span className="font-semibold">{successToast}</span>
        </div>
      )}

      {/* Error Alert Message */}
      {errorMessage && (
        <div className="mb-3 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 shrink-0">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Loading Skeletons or Product Cards Grid */}
      {isLoading ? (
        <div className="flex-1 overflow-y-auto pe-1 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/40 animate-pulse flex flex-col justify-between min-h-[160px]"
            >
              <div className="w-full h-24 rounded-lg bg-zinc-200 dark:bg-zinc-700 mb-2" />
              <div className="h-3 bg-zinc-200 dark:bg-zinc-700 rounded w-1/2 mb-1" />
              <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-3/4 mb-3" />
              <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto pe-1 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3">
          {products.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onAddToCart={onAddToCart}
              formatCurrency={formatCurrency}
            />
          ))}

          {products.length === 0 && (
            <div className="col-span-full py-12 text-center text-xs text-zinc-500">
              {t.inventory.noProducts}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
