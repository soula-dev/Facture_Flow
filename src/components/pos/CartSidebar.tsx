import React from 'react';
import { ShoppingCart, X, Sparkles, CheckCircle2 } from 'lucide-react';
import { CartItem, Client, PaymentMethod } from '@/types';
import { isWalkInClient, getLoyaltyTier, getLoyaltyTierKey } from '@/lib/loyalty';
import { CartItemRow } from './CartItemRow';
import { LoyaltyClientBadge } from './LoyaltyClientBadge';
import { AttachClientModal } from './AttachClientModal';

interface CartSidebarProps {
  isMobile?: boolean;
  onCloseMobile?: () => void;
  cart: CartItem[];
  selectedClient: Client;
  clients: Client[];
  selectedCartItemId: string | null;
  onSelectCartItem: (id: string) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onPriceOverride: (productId: string, currentPrice: number) => void;
  onSelectClient: (client: Client) => void;
  onResetToWalkIn: () => void;
  onClientCreated: (client: Client) => void;
  globalDiscount: number;
  setGlobalDiscount: (val: number) => void;
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  itemCount: number;
  isTvaEnabled: boolean;
  toggleTva: () => void;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (method: PaymentMethod) => void;
  isProcessingCheckout: boolean;
  onCheckout: () => void;
  formatCurrency: (amount: number) => string;
  isRTL: boolean;
  isCashier: boolean;
  t: any;
  setSuccessToast: (msg: string | null) => void;
  setErrorMessage: (msg: string | null) => void;
}

export function CartSidebar({
  isMobile = false,
  onCloseMobile,
  cart,
  selectedClient,
  clients,
  selectedCartItemId,
  onSelectCartItem,
  onUpdateQuantity,
  onRemoveItem,
  onPriceOverride,
  onSelectClient,
  onResetToWalkIn,
  onClientCreated,
  globalDiscount,
  setGlobalDiscount,
  subtotal,
  taxTotal,
  grandTotal,
  itemCount,
  isTvaEnabled,
  toggleTva,
  paymentMethod,
  setPaymentMethod,
  isProcessingCheckout,
  onCheckout,
  formatCurrency,
  isRTL,
  isCashier,
  t,
  setSuccessToast,
  setErrorMessage,
}: CartSidebarProps) {
  const [isClientSearchOpen, setIsClientSearchOpen] = React.useState(false);

  const isWalkIn = isWalkInClient(selectedClient);
  const tier = getLoyaltyTier(selectedClient);

  return (
    <div className="flex flex-col h-full">
      {/* Cart Header & Client Selection */}
      <div className="pb-3 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-500" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {t.pos.cart}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
              {itemCount} {t.common.items}
            </span>
            {isMobile && onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-200 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Client & Loyalty Selection Badge or Search Modal */}
        <div className="space-y-2">
          <AttachClientModal
            isOpen={isClientSearchOpen}
            onClose={() => setIsClientSearchOpen(false)}
            clients={clients}
            selectedClientId={selectedClient.id}
            onSelectClient={onSelectClient}
            onResetToWalkIn={onResetToWalkIn}
            onClientCreated={onClientCreated}
            setSuccessToast={setSuccessToast}
            setErrorMessage={setErrorMessage}
          />

          {!isClientSearchOpen && (
            <LoyaltyClientBadge
              selectedClient={selectedClient}
              onOpenSearch={() => setIsClientSearchOpen(true)}
              onResetToWalkIn={onResetToWalkIn}
            />
          )}
        </div>
      </div>

      {/* Cart Items List */}
      <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pe-1">
        {cart.map((item) => (
          <CartItemRow
            key={item.product.id}
            item={item}
            isSelected={selectedCartItemId === item.product.id}
            onSelect={onSelectCartItem}
            onUpdateQuantity={onUpdateQuantity}
            onRemove={onRemoveItem}
            onPriceOverride={onPriceOverride}
            formatCurrency={formatCurrency}
            isCashier={isCashier}
            unitPriceOverrideLabel={t.pos.unitPriceOverride}
            qtyAvailableLabel={t.inventory.qtyAvailable}
          />
        ))}

        {cart.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center py-12 text-zinc-400">
            <ShoppingCart className="w-12 h-12 mb-2 opacity-30" />
            <p className="text-xs font-semibold">{t.pos.emptyCart}</p>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              {t.pos.startScanning}
            </p>
          </div>
        )}
      </div>

      {/* Cart Totals & Checkout Panel */}
      <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2.5 shrink-0">
        {/* Global Discount Input */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-zinc-500">{t.pos.discount}:</span>
              {!isWalkIn && globalDiscount > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded font-mono font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  {tier.label} {tier.discount}
                </span>
              )}
            </div>
            <input
              type="number"
              min="0"
              value={globalDiscount || ''}
              onChange={(e) => setGlobalDiscount(Number(e.target.value) || 0)}
              placeholder="0.00"
              className="w-24 px-3 py-2 min-h-[40px] bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-end font-mono text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none"
            />
          </div>

          {/* Automated Loyalty Discount Breakdown Pill */}
          {!isWalkIn && globalDiscount > 0 && (
            <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 font-medium">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>
                  {tier.label} Loyalty Reward ({tier.discount}):
                </span>
              </span>
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                -{formatCurrency(globalDiscount)}
              </span>
            </div>
          )}
        </div>

        <div className="flex justify-between text-xs text-zinc-500">
          <span>{t.pos.subtotal}:</span>
          <span className="font-mono font-medium">{formatCurrency(subtotal)}</span>
        </div>

        {/* Interactive TVA Toggle Switch */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-zinc-100/90 dark:bg-zinc-800/70 border border-zinc-200/80 dark:border-zinc-700/60 backdrop-blur-md transition-all min-h-[44px]">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full transition-colors ${
                isTvaEnabled
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]'
                  : 'bg-zinc-400 dark:bg-zinc-600'
              }`}
            />
            <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              {t.pos.applyTva || 'Apply 19% TVA'}
            </span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold transition-colors ${
                isTvaEnabled
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-zinc-200 dark:bg-zinc-700/60 text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {isTvaEnabled ? '19%' : t.pos.exempt || '0%'}
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isTvaEnabled}
            onClick={() => toggleTva()}
            title={isTvaEnabled ? 'Disable 19% TVA' : 'Enable 19% TVA'}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
              isTvaEnabled
                ? 'bg-emerald-600 dark:bg-emerald-500 shadow-sm shadow-emerald-500/30'
                : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out mt-[2px] ${
                isTvaEnabled
                  ? isRTL ? '-translate-x-5' : 'translate-x-5'
                  : isRTL ? '-translate-x-0.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {/* Tax (TVA) Row */}
        <div
          className={`flex justify-between text-xs transition-colors ${
            isTvaEnabled
              ? 'text-zinc-600 dark:text-zinc-400'
              : 'text-zinc-400 dark:text-zinc-500'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <span>{t.pos.tax}:</span>
            {!isTvaEnabled && (
              <span className="text-[10px] font-normal text-amber-500/90 dark:text-amber-400/90 bg-amber-500/10 px-1.5 py-0.2 rounded border border-amber-500/20">
                {t.pos.exempt || 'Exonéré'}
              </span>
            )}
          </span>
          <span className={`font-mono font-medium ${!isTvaEnabled ? 'line-through opacity-70' : ''}`}>
            {formatCurrency(taxTotal)}
          </span>
        </div>

        <div className="flex justify-between text-base font-black border-t border-zinc-200 dark:border-zinc-800 pt-2 text-zinc-900 dark:text-white">
          <span>{t.pos.grandTotal}:</span>
          <span className="font-mono text-indigo-600 dark:text-indigo-400 text-lg">
            {formatCurrency(grandTotal)}
          </span>
        </div>

        {/* Payment Method Selector */}
        <div className="grid grid-cols-4 gap-1.5 pt-1">
          {(['cash', 'card', 'bank_transfer', 'cheque'] as PaymentMethod[]).map((method) => (
            <button
              key={method}
              type="button"
              onClick={() => setPaymentMethod(method)}
              className={`py-2.5 min-h-[44px] rounded-xl text-[10px] font-bold uppercase transition flex items-center justify-center ${
                paymentMethod === method
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {t.pos[method === 'cheque' ? 'check' : method === 'bank_transfer' ? 'bankTransfer' : method] || method}
            </button>
          ))}
        </div>

        {/* Checkout Button */}
        <button
          id="pos-checkout-button"
          type="button"
          disabled={cart.length === 0 || isProcessingCheckout}
          onClick={onCheckout}
          className="w-full py-3.5 min-h-[48px] bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2 mt-2 cursor-pointer"
        >
          {isProcessingCheckout ? (
            <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.pos.createFacture}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
