'use client';

import React, { useState, useEffect, useRef, useMemo, useDeferredValue, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Lock } from 'lucide-react';
import { usePosStore } from '@/store/posStore';
import { useAuthStore } from '@/store/authStore';
import { useI18nStore } from '@/store/i18nStore';
import { Product, Category, Client, Facture } from '@/types';
import { ManagerPinModal } from '@/components/ManagerPinModal';
import { playScanSound } from '@/lib/sound';
import { TOAST_MS, SCANNER_BURST_THRESHOLD_MS } from '@/lib/constants';
import { ProductGrid } from '@/components/pos/ProductGrid';
import { CartSidebar } from '@/components/pos/CartSidebar';
import { PriceOverrideModal } from '@/components/pos/PriceOverrideModal';
import { KeyboardShortcutsFooter } from '@/components/pos/KeyboardShortcutsFooter';

// Code-split heavy modals to reduce initial POS bundle size
const BarcodeScannerModal = dynamic(
  () => import('@/components/BarcodeScannerModal').then((mod) => mod.BarcodeScannerModal),
  { ssr: false }
);

const PrintableInvoice = dynamic(
  () => import('@/components/PrintableInvoice').then((mod) => mod.PrintableInvoice),
  { ssr: false }
);

export default function PosPage() {
  // Granular atomic store selectors to eliminate unnecessary full-tree re-renders
  const currentUser = useAuthStore((s) => s.currentUser);
  const t = useI18nStore((s) => s.t);
  const formatCurrency = useI18nStore((s) => s.formatCurrency);
  const isRTL = useI18nStore((s) => s.isRTL);

  const cart = usePosStore((s) => s.cart);
  const selectedClient = usePosStore((s) => s.selectedClient);
  const globalDiscount = usePosStore((s) => s.globalDiscount);
  const paymentMethod = usePosStore((s) => s.paymentMethod);
  const notes = usePosStore((s) => s.notes);
  const isTvaEnabled = usePosStore((s) => s.isTvaEnabled);
  const isManagerPinModalOpen = usePosStore((s) => s.isManagerPinModalOpen);

  const toggleTva = usePosStore((s) => s.toggleTva);
  const addToCart = usePosStore((s) => s.addToCart);
  const updateItemQuantity = usePosStore((s) => s.updateItemQuantity);
  const setItemPrice = usePosStore((s) => s.setItemPrice);
  const removeFromCart = usePosStore((s) => s.removeFromCart);
  const clearCart = usePosStore((s) => s.clearCart);
  const setSelectedClient = usePosStore((s) => s.setSelectedClient);
  const setGlobalDiscount = usePosStore((s) => s.setGlobalDiscount);
  const setPaymentMethod = usePosStore((s) => s.setPaymentMethod);
  const getSubtotal = usePosStore((s) => s.getSubtotal);
  const getItemDiscountTotal = usePosStore((s) => s.getItemDiscountTotal);
  const getTaxTotal = usePosStore((s) => s.getTaxTotal);
  const getTotalAmount = usePosStore((s) => s.getTotalAmount);
  const getItemCount = usePosStore((s) => s.getItemCount);
  const openManagerPinModal = usePosStore((s) => s.openManagerPinModal);
  const closeManagerPinModal = usePosStore((s) => s.closeManagerPinModal);
  const applyAuthorizedPinAction = usePosStore((s) => s.applyAuthorizedPinAction);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  const [completedFacture, setCompletedFacture] = useState<Facture | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Price override modal state for individual items
  const [overrideItem, setOverrideItem] = useState<{ productId: string; currentPrice: number; productName?: string } | null>(null);

  // Active selected cart item for keyboard navigation (+, -, Del)
  const [selectedCartItemId, setSelectedCartItemId] = useState<string | null>(null);

  // -------------------------------------------------------------
  // Global Hardware USB / Bluetooth Scanner Listener
  // -------------------------------------------------------------
  const barcodeBufferRef = useRef<string>('');
  const lastKeyTimeRef = useRef<number>(0);

  // ── O(1) hash-map: (barcode | sku).toLowerCase() → Product ──
  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    products.forEach((p) => {
      if (p.barcode) map.set(p.barcode.trim().toLowerCase(), p);
      map.set(p.sku.trim().toLowerCase(), p);
    });
    return map;
  }, [products]);

  // Keep refs so the global keydown listener always reads latest state without stale closures
  const productMapRef = useRef(productMap);
  productMapRef.current = productMap;

  const clientsRef = useRef(clients);
  clientsRef.current = clients;

  const selectedCartItemIdRef = useRef(selectedCartItemId);
  selectedCartItemIdRef.current = selectedCartItemId;

  const cartRef = useRef(cart);
  cartRef.current = cart;

  const isProcessingCheckoutRef = useRef(isProcessingCheckout);
  isProcessingCheckoutRef.current = isProcessingCheckout;

  // Auto-select latest item when cart changes or selection becomes invalid
  useEffect(() => {
    if (cart.length > 0) {
      if (!selectedCartItemId || !cart.some((it) => it.product.id === selectedCartItemId)) {
        setSelectedCartItemId(cart[cart.length - 1].product.id);
      }
    } else {
      setSelectedCartItemId(null);
    }
  }, [cart, selectedCartItemId]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      // ── 1. F4: Focus Search / Barcode Input ──────────────────────
      if (e.key === 'F4') {
        e.preventDefault();
        const searchInput = document.getElementById('pos-barcode-search') as HTMLInputElement | null;
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
        return;
      }

      // ── 2. Escape: Close any open modal or blur search ────────────
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsScannerOpen(false);
        setIsPrintModalOpen(false);
        closeManagerPinModal();
        setOverrideItem(null);
        setIsMobileCartOpen(false);
        if (isInput && target?.id === 'pos-barcode-search') {
          target.blur();
        }
        return;
      }

      // ── 3. F2 or Ctrl+Enter: Trigger Checkout Instantly ──────────
      if (e.key === 'F2' || (e.ctrlKey && e.key === 'Enter')) {
        e.preventDefault();
        if (cartRef.current.length > 0 && !isProcessingCheckoutRef.current) {
          const checkoutBtn = document.getElementById('pos-checkout-button');
          if (checkoutBtn) {
            checkoutBtn.click();
          }
        }
        return;
      }

      // ── 4. Cart Item Shortcuts (Only when NOT typing in form fields) ─
      if (!isInput) {
        // + or ArrowUp: Increment quantity of selected item
        if (e.key === '+' || e.key === '=' || e.key === 'ArrowUp') {
          e.preventDefault();
          const activeId =
            selectedCartItemIdRef.current ||
            (cartRef.current.length > 0 ? cartRef.current[cartRef.current.length - 1].product.id : null);
          if (activeId) {
            updateItemQuantity(activeId, 1);
            playScanSound('success');
          }
          return;
        }

        // - or ArrowDown: Decrement quantity of selected item
        if (e.key === '-' || e.key === '_' || e.key === 'ArrowDown') {
          e.preventDefault();
          const activeId =
            selectedCartItemIdRef.current ||
            (cartRef.current.length > 0 ? cartRef.current[cartRef.current.length - 1].product.id : null);
          if (activeId) {
            updateItemQuantity(activeId, -1);
            playScanSound('success');
          }
          return;
        }

        // Delete or Backspace: Remove selected item from cart
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          const activeId =
            selectedCartItemIdRef.current ||
            (cartRef.current.length > 0 ? cartRef.current[cartRef.current.length - 1].product.id : null);
          if (activeId) {
            removeFromCart(activeId);
            playScanSound('success');
          }
          return;
        }
      }

      // ── 5. Hardware USB/Bluetooth Barcode Scanner Reader ───────────
      const currentTime = Date.now();
      const timeDiff = currentTime - lastKeyTimeRef.current;
      lastKeyTimeRef.current = currentTime;

      // Hardware barcode scanners burst characters rapidly (< 70ms) ending with Enter
      if (e.key === 'Enter') {
        const scannedCode = barcodeBufferRef.current.trim();
        barcodeBufferRef.current = '';

        if (scannedCode.length >= 3) {
          // Check if hardware scanner scanned a customer Loyalty Card
          const loyaltyMatch = clientsRef.current.find(
            (c) =>
              c.loyaltyCode?.toLowerCase() === scannedCode.toLowerCase() ||
              (scannedCode.toUpperCase() === 'WALK-IN' && (c.id === 'client-walkin' || c.loyaltyCode === 'WALK-IN'))
          );

          if (loyaltyMatch) {
            e.preventDefault();
            setSelectedClient(loyaltyMatch);
            playScanSound('success');
            setSuccessToast(`⭐ Loyalty Card: ${loyaltyMatch.name} (${loyaltyMatch.loyaltyTier || 'Member'})`);
            setTimeout(() => setSuccessToast(null), TOAST_MS.medium);
            return;
          }

          const matched = productMapRef.current.get(scannedCode.toLowerCase());

          if (matched) {
            e.preventDefault();
            playScanSound('success');
            const res = addToCart(matched, 1);
            if (res.success) {
              setSelectedCartItemId(matched.id);
              setSuccessToast(`✓ Scanned: ${matched.name}`);
              setTimeout(() => setSuccessToast(null), TOAST_MS.short);
            } else {
              playScanSound('error');
              setErrorMessage(res.message || t.pos.insufficientStock);
              setTimeout(() => setErrorMessage(null), TOAST_MS.medium);
            }
          } else if (!isInput) {
            playScanSound('error');
            setErrorMessage(`❌ Barcode not found: "${scannedCode}"`);
            setTimeout(() => setErrorMessage(null), TOAST_MS.long);
          }
        }
        return;
      }

      // Ignore modifiers and non-printable keys for the barcode buffer
      if (e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) {
        return;
      }

      // If buffer gap is too long, reset the buffer (human typing vs hardware scanner burst)
      if (timeDiff > SCANNER_BURST_THRESHOLD_MS && !isInput) {
        barcodeBufferRef.current = '';
      }

      if (!isInput) {
        barcodeBufferRef.current += e.key;
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [addToCart, updateItemQuantity, removeFromCart, closeManagerPinModal, setSelectedClient, t.pos.insufficientStock]);

  const fetchPosData = async () => {
    try {
      setIsLoadingProducts(true);
      const [prodRes, clientsRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/clients'),
      ]);
      const prodData = await prodRes.json();
      const clientsData = await clientsRes.json();

      if (prodData.success) {
        setProducts(prodData.products);
        const cats: Category[] = [];
        prodData.products.forEach((p: Product) => {
          if (p.category && !cats.find((c) => c.id === p.category?.id)) {
            cats.push(p.category);
          }
        });
        setCategories(cats);
      }
      if (clientsData.success) {
        setClients(clientsData.clients);
      }
    } catch (err) {
      console.error('Failed to load POS data', err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchPosData();
  }, []);

  const handleResetToWalkIn = useCallback(() => {
    const walkIn =
      clients.find((c) => c.id === 'client-walkin' || c.loyaltyCode === 'WALK-IN') ||
      clients.find((c) => c.name.toLowerCase().includes('walk-in') || c.name.toLowerCase().includes('comptoir')) ||
      clients[0];
    if (walkIn) {
      setSelectedClient(walkIn);
      setSuccessToast(`✓ Reset to Walk-In Customer`);
      setTimeout(() => setSuccessToast(null), TOAST_MS.short);
    }
  }, [clients, setSelectedClient]);

  // Non-blocking deferred search input ensures 60fps typing without rendering stutter
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const filteredProducts = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q))
      );
    });
  }, [products, selectedCategory, deferredSearchQuery]);

  const handleAddToCart = useCallback((product: Product) => {
    const res = addToCart(product, 1);
    if (!res.success) {
      playScanSound('error');
      setErrorMessage(res.message || t.pos.insufficientStock);
      setTimeout(() => setErrorMessage(null), TOAST_MS.medium);
    } else {
      playScanSound('success');
      setSelectedCartItemId(product.id);
    }
  }, [addToCart, t.pos.insufficientStock]);

  const handlePriceOverrideClick = useCallback((productId: string, currentPrice: number) => {
    const prod = products.find((p) => p.id === productId);
    setOverrideItem({ productId, currentPrice, productName: prod?.name });

    if (currentUser.role === 'cashier') {
      openManagerPinModal({
        type: 'price_override',
        productId,
        newPrice: currentPrice,
      });
    }
  }, [currentUser.role, products, openManagerPinModal]);

  const handleApplyPriceOverride = useCallback((newPrice: number) => {
    if (overrideItem) {
      setItemPrice(overrideItem.productId, newPrice, true);
      setOverrideItem(null);
    }
  }, [overrideItem, setItemPrice]);

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    setIsProcessingCheckout(true);
    try {
      const payload = {
        clientId: selectedClient.id,
        userId: currentUser.id,
        items: cart.map((item) => {
          let itemDiscount = 0;
          const base = item.unitPrice * item.quantity;
          if (item.discount > 0) {
            itemDiscount =
              item.discountType === 'percentage'
                ? (base * item.discount) / 100
                : item.discount;
          }
          return {
            productId: item.product.id,
            quantity: item.quantity,
            unitCost: item.product.unitCost,
            unitPrice: item.unitPrice,
            discount: itemDiscount,
            totalPrice: Math.max(0, base - itemDiscount),
          };
        }),
        subtotal: getSubtotal(),
        discountAmount: globalDiscount + getItemDiscountTotal(),
        taxAmount: getTaxTotal(),
        totalAmount: getTotalAmount(),
        hasTva: isTvaEnabled,
        paymentMethod,
        notes,
      };

      const res = await fetch('/api/factures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success && data.facture) {
        try {
          const confettiModule = (await import('canvas-confetti')).default;
          confettiModule({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch (e) {}

        setCompletedFacture(data.facture);
        clearCart();
        setIsPrintModalOpen(true);
        setIsMobileCartOpen(false);
        fetchPosData();
      } else {
        setErrorMessage(data.message || t.common.error);
        setTimeout(() => setErrorMessage(null), TOAST_MS.long);
      }
    } catch (err: any) {
      setErrorMessage(err.message || t.common.error);
      setTimeout(() => setErrorMessage(null), TOAST_MS.long);
    } finally {
      setIsProcessingCheckout(false);
    }
  };

  if (currentUser.role === 'stocker') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-4">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center mb-4">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
          POS Sales Restricted
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mb-6">
          The Stocker role is dedicated to warehouse and inventory operations. Creating sales and checkout is restricted to Cashiers and Managers.
        </p>
        <a
          href="/inventory"
          className="px-5 py-3 min-h-[44px] bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/30 transition flex items-center justify-center"
        >
          Go to Inventory Management
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 min-h-[calc(100vh-6.5rem)] pb-20 lg:pb-4">
      {/* ================= LEFT SECTION: CATALOG & BARCODE TRIGGER ================= */}
      <ProductGrid
        products={filteredProducts}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenScanner={() => setIsScannerOpen(true)}
        onAddToCart={handleAddToCart}
        formatCurrency={formatCurrency}
        successToast={successToast}
        errorMessage={errorMessage}
        isLoading={isLoadingProducts}
        t={t}
      />

      {/* ================= RIGHT SECTION (DESKTOP): SIDEBAR CART ================= */}
      <div className="hidden lg:flex w-96 flex-col bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm overflow-hidden shrink-0">
        <CartSidebar
          cart={cart}
          selectedClient={selectedClient}
          clients={clients}
          selectedCartItemId={selectedCartItemId}
          onSelectCartItem={setSelectedCartItemId}
          onUpdateQuantity={updateItemQuantity}
          onRemoveItem={removeFromCart}
          onPriceOverride={handlePriceOverrideClick}
          onSelectClient={setSelectedClient}
          onResetToWalkIn={handleResetToWalkIn}
          onClientCreated={(newClient) => setClients((prev) => [newClient, ...prev])}
          globalDiscount={globalDiscount}
          setGlobalDiscount={setGlobalDiscount}
          subtotal={getSubtotal()}
          taxTotal={getTaxTotal()}
          grandTotal={getTotalAmount()}
          itemCount={getItemCount()}
          isTvaEnabled={isTvaEnabled}
          toggleTva={toggleTva}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          isProcessingCheckout={isProcessingCheckout}
          onCheckout={handleCheckout}
          formatCurrency={formatCurrency}
          isRTL={isRTL}
          isCashier={currentUser.role === 'cashier'}
          t={t}
          setSuccessToast={setSuccessToast}
          setErrorMessage={setErrorMessage}
        />
      </div>

      {/* ================= MOBILE CART BOTTOM SHEET DRAWER ================= */}
      {isMobileCartOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileCartOpen(false)}
          />
          <div className="relative z-50 w-full max-h-[85vh] bg-white dark:bg-zinc-900 rounded-t-3xl border-t border-zinc-200 dark:border-zinc-800 shadow-2xl p-4 sm:p-5 flex flex-col animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto mb-3 shrink-0" />
            <div className="flex-1 overflow-hidden">
              <CartSidebar
                isMobile
                onCloseMobile={() => setIsMobileCartOpen(false)}
                cart={cart}
                selectedClient={selectedClient}
                clients={clients}
                selectedCartItemId={selectedCartItemId}
                onSelectCartItem={setSelectedCartItemId}
                onUpdateQuantity={updateItemQuantity}
                onRemoveItem={removeFromCart}
                onPriceOverride={handlePriceOverrideClick}
                onSelectClient={setSelectedClient}
                onResetToWalkIn={handleResetToWalkIn}
                onClientCreated={(newClient) => setClients((prev) => [newClient, ...prev])}
                globalDiscount={globalDiscount}
                setGlobalDiscount={setGlobalDiscount}
                subtotal={getSubtotal()}
                taxTotal={getTaxTotal()}
                grandTotal={getTotalAmount()}
                itemCount={getItemCount()}
                isTvaEnabled={isTvaEnabled}
                toggleTva={toggleTva}
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                isProcessingCheckout={isProcessingCheckout}
                onCheckout={handleCheckout}
                formatCurrency={formatCurrency}
                isRTL={isRTL}
                isCashier={currentUser.role === 'cashier'}
                t={t}
                setSuccessToast={setSuccessToast}
                setErrorMessage={setErrorMessage}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= MODALS ================= */}
      {/* 1. Barcode Scanner Modal (Native Camera & Manual) */}
      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        products={products}
        onProductScanned={(prod) => handleAddToCart(prod)}
      />

      {/* 2. Manager PIN Authorization Modal */}
      <ManagerPinModal
        isOpen={isManagerPinModalOpen}
        onClose={closeManagerPinModal}
        title={t.managerPin.title}
        description={t.managerPin.desc}
        onSuccess={() => {
          applyAuthorizedPinAction();
        }}
      />

      {/* 3. Modern Price Override Modal (Replaces window.prompt) */}
      <PriceOverrideModal
        isOpen={currentUser.role !== 'cashier' && overrideItem !== null}
        onClose={() => setOverrideItem(null)}
        currentPrice={overrideItem?.currentPrice || 0}
        productName={overrideItem?.productName}
        currency={t.common.currency}
        onConfirm={handleApplyPriceOverride}
      />

      {/* 4. Dual Printable Invoice Modal (A4 & 80mm Thermal Receipt) */}
      <PrintableInvoice
        facture={completedFacture}
        isOpen={isPrintModalOpen}
        onClose={() => {
          setIsPrintModalOpen(false);
          setCompletedFacture(null);
        }}
      />

      {/* ================= KEYBOARD SHORTCUTS LEGEND FOOTER ================= */}
      <KeyboardShortcutsFooter />
    </div>
  );
}
