import React from 'react';
import { Plus } from 'lucide-react';
import { Product } from '@/types';
import { StockBadge } from '@/components/StockBadge';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  formatCurrency: (amount: number) => string;
}

export const ProductCard = React.memo(function ProductCard({
  product,
  onAddToCart,
  formatCurrency,
}: ProductCardProps) {
  const isOutOfStock = product.quantitySellable <= 0;

  return (
    <button
      type="button"
      disabled={isOutOfStock}
      onClick={() => onAddToCart(product)}
      className={`p-2.5 sm:p-3 rounded-xl border text-start flex flex-col justify-between transition-all group relative overflow-hidden min-h-[160px] ${
        isOutOfStock
          ? 'opacity-40 cursor-not-allowed bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
          : 'bg-zinc-50 dark:bg-zinc-800/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-700/60 hover:border-indigo-500/50 hover:shadow-md'
      }`}
    >
      {/* Product Image Thumbnail */}
      <div className="w-full h-20 sm:h-24 rounded-lg bg-zinc-200 dark:bg-zinc-900 overflow-hidden mb-2 relative">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-400 text-xs font-mono">
            {product.sku}
          </div>
        )}
        <div className="absolute top-1 end-1">
          <StockBadge quantity={product.quantitySellable} minThreshold={product.minStockThreshold} />
        </div>
      </div>

      <div>
        <span className="font-mono text-[9px] sm:text-[10px] text-zinc-400 uppercase block truncate">
          {product.barcode || product.sku}
        </span>
        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-tight mt-0.5">
          {product.name}
        </h4>
      </div>

      <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-700/60 flex items-center justify-between">
        <span className="text-xs font-black font-mono text-indigo-600 dark:text-indigo-400">
          {formatCurrency(product.sellingPrice)}
        </span>
        <span className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-500 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition">
          <Plus className="w-4 h-4" />
        </span>
      </div>
    </button>
  );
});
