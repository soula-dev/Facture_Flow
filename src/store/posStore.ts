import { create } from 'zustand';
import { Product, CartItem, Client, PaymentMethod } from '@/types';
import { initialClients } from '@/lib/mock-data';
import {
  isWalkInClient,
  calculateLoyaltyDiscount,
  calculateCartSubtotal,
} from '@/lib/loyalty';
import { WALKIN_CLIENT_ID, WALKIN_LOYALTY_CODE } from '@/lib/constants';

interface PosState {
  cart: CartItem[];
  selectedClient: Client;
  globalDiscount: number; // overall cart discount amount
  paymentMethod: PaymentMethod;
  notes: string;
  isCheckingOut: boolean;
  isManagerPinModalOpen: boolean;
  pinActionPending: {
    type: 'price_override' | 'custom_discount';
    productId: string;
    newPrice?: number;
    newDiscount?: number;
  } | null;
  barcodeScanQuery: string;

  isTvaEnabled: boolean;
  setIsTvaEnabled: (val: boolean) => void;
  toggleTva: () => void;

  // Actions
  addToCart: (product: Product, quantity?: number) => { success: boolean; message?: string };
  updateItemQuantity: (productId: string, delta: number) => boolean;
  setItemQuantity: (productId: string, quantity: number) => boolean;
  setItemPrice: (productId: string, newPrice: number, isAuthorized?: boolean) => boolean;
  setItemDiscount: (productId: string, discount: number, discountType: 'percentage' | 'fixed') => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  setSelectedClient: (client: Client) => void;
  setGlobalDiscount: (discount: number) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setNotes: (notes: string) => void;
  setIsCheckingOut: (val: boolean) => void;
  openManagerPinModal: (pendingAction: PosState['pinActionPending']) => void;
  closeManagerPinModal: () => void;
  applyAuthorizedPinAction: () => void;

  // Calculations
  getSubtotal: () => number;
  getItemDiscountTotal: () => number;
  getTaxTotal: () => number;
  getTotalAmount: () => number;
  getItemCount: () => number;
}

/** Resolve the default walk-in client from the initialClients array */
const getDefaultWalkIn = (): Client => {
  return (
    initialClients.find(
      (c) => c.id === WALKIN_CLIENT_ID || c.loyaltyCode === WALKIN_LOYALTY_CODE
    ) || initialClients[0]
  );
};

/** Compute auto-loyalty discount and return a partial state update if applicable */
const loyaltyUpdate = (client: Client, cart: CartItem[]): Partial<PosState> => {
  if (isWalkInClient(client)) return {};
  const disc = calculateLoyaltyDiscount(client, cart);
  return disc > 0 ? { globalDiscount: disc } : {};
};

export const usePosStore = create<PosState>((set, get) => ({
  cart: [],
  selectedClient: getDefaultWalkIn(),
  globalDiscount: 0,
  paymentMethod: 'cash',
  notes: '',
  isCheckingOut: false,
  isManagerPinModalOpen: false,
  pinActionPending: null,
  barcodeScanQuery: '',
  isTvaEnabled: true,
  setIsTvaEnabled: (val: boolean) => set({ isTvaEnabled: val }),
  toggleTva: () => set((state) => ({ isTvaEnabled: !state.isTvaEnabled })),

  addToCart: (product: Product, quantity = 1) => {
    const { cart, selectedClient } = get();
    if (product.quantitySellable <= 0) {
      return { success: false, message: `"${product.name}" is completely out of stock!` };
    }

    const existingIndex = cart.findIndex((item) => item.product.id === product.id);

    if (existingIndex !== -1) {
      const currentQty = cart[existingIndex].quantity;
      if (currentQty + quantity > product.quantitySellable) {
        return {
          success: false,
          message: `Cannot add more. Sellable stock limit reached (${product.quantitySellable} units max).`,
        };
      }
      // Immutable update: spread both array AND the item object
      const updatedCart = cart.map((item, i) =>
        i === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
      );
      set({ cart: updatedCart, ...loyaltyUpdate(selectedClient, updatedCart) });
      return { success: true };
    } else {
      if (quantity > product.quantitySellable) {
        return {
          success: false,
          message: `Only ${product.quantitySellable} units available in stock.`,
        };
      }
      const newItem: CartItem = {
        product,
        quantity,
        unitPrice: product.sellingPrice,
        originalPrice: product.sellingPrice,
        discount: 0,
        discountType: 'percentage',
        taxRate: product.taxRate || 20,
      };
      const updatedCart = [...cart, newItem];
      set({ cart: updatedCart, ...loyaltyUpdate(selectedClient, updatedCart) });
      return { success: true };
    }
  },

  updateItemQuantity: (productId: string, delta: number) => {
    const { cart, selectedClient } = get();
    const index = cart.findIndex((item) => item.product.id === productId);
    if (index === -1) return false;

    const currentItem = cart[index];
    const newQty = currentItem.quantity + delta;

    if (newQty <= 0) {
      get().removeFromCart(productId);
      return true;
    }

    if (newQty > currentItem.product.quantitySellable) {
      return false;
    }

    // Immutable update
    const updatedCart = cart.map((item, i) =>
      i === index ? { ...item, quantity: newQty } : item
    );
    set({ cart: updatedCart, ...loyaltyUpdate(selectedClient, updatedCart) });
    return true;
  },

  setItemQuantity: (productId: string, quantity: number) => {
    const { cart, selectedClient } = get();
    const index = cart.findIndex((item) => item.product.id === productId);
    if (index === -1) return false;

    const currentItem = cart[index];
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return true;
    }

    if (quantity > currentItem.product.quantitySellable) {
      return false;
    }

    // Immutable update
    const updatedCart = cart.map((item, i) =>
      i === index ? { ...item, quantity } : item
    );
    set({ cart: updatedCart, ...loyaltyUpdate(selectedClient, updatedCart) });
    return true;
  },

  setItemPrice: (productId: string, newPrice: number, isAuthorized = false) => {
    const { cart } = get();
    const index = cart.findIndex((item) => item.product.id === productId);
    if (index === -1) return false;

    if (!isAuthorized) {
      // Need Manager Authorization
      get().openManagerPinModal({
        type: 'price_override',
        productId,
        newPrice,
      });
      return false;
    }

    // Immutable update
    const updatedCart = cart.map((item, i) =>
      i === index ? { ...item, unitPrice: Math.max(0, newPrice), isPriceOverridden: true } : item
    );
    const { selectedClient } = get();
    set({ cart: updatedCart, ...loyaltyUpdate(selectedClient, updatedCart) });
    return true;
  },

  setItemDiscount: (productId: string, discount: number, discountType: 'percentage' | 'fixed') => {
    const { cart } = get();
    const index = cart.findIndex((item) => item.product.id === productId);
    if (index === -1) return;

    // Immutable update
    const updatedCart = cart.map((item, i) =>
      i === index ? { ...item, discount: Math.max(0, discount), discountType } : item
    );
    const { selectedClient } = get();
    set({ cart: updatedCart, ...loyaltyUpdate(selectedClient, updatedCart) });
  },

  removeFromCart: (productId: string) => {
    const { cart, selectedClient } = get();
    const updatedCart = cart.filter((item) => item.product.id !== productId);
    set({ cart: updatedCart, ...loyaltyUpdate(selectedClient, updatedCart) });
  },

  clearCart: () => {
    set({
      cart: [],
      selectedClient: getDefaultWalkIn(),
      globalDiscount: 0,
      notes: '',
      isCheckingOut: false,
    });
  },

  setSelectedClient: (client: Client) => {
    const { cart } = get();
    const autoDiscount = calculateLoyaltyDiscount(client, cart);
    set({
      selectedClient: client,
      globalDiscount: autoDiscount,
    });
  },
  setGlobalDiscount: (discount: number) => set({ globalDiscount: Math.max(0, discount) }),
  setPaymentMethod: (method: PaymentMethod) => set({ paymentMethod: method }),
  setNotes: (notes: string) => set({ notes }),
  setIsCheckingOut: (val: boolean) => set({ isCheckingOut: val }),

  openManagerPinModal: (pendingAction) =>
    set({ isManagerPinModalOpen: true, pinActionPending: pendingAction }),

  closeManagerPinModal: () => set({ isManagerPinModalOpen: false, pinActionPending: null }),

  applyAuthorizedPinAction: () => {
    const { pinActionPending, cart } = get();
    if (!pinActionPending) return;

    if (pinActionPending.type === 'price_override' && pinActionPending.newPrice !== undefined) {
      const index = cart.findIndex((item) => item.product.id === pinActionPending.productId);
      if (index !== -1) {
        // Immutable update
        const updatedCart = cart.map((item, i) =>
          i === index
            ? { ...item, unitPrice: Math.max(0, pinActionPending.newPrice!), isPriceOverridden: true }
            : item
        );
        set({ cart: updatedCart });
      }
    }
    set({ isManagerPinModalOpen: false, pinActionPending: null });
  },

  getSubtotal: () => {
    const { cart } = get();
    return calculateCartSubtotal(cart);
  },

  getItemDiscountTotal: () => {
    const { cart } = get();
    return cart.reduce((acc, item) => {
      const base = item.unitPrice * item.quantity;
      let disc = 0;
      if (item.discount > 0) {
        if (item.discountType === 'percentage') {
          disc = (base * item.discount) / 100;
        } else {
          disc = Math.min(base, item.discount);
        }
      }
      return acc + disc;
    }, 0);
  },

  getTaxTotal: () => {
    const { isTvaEnabled, globalDiscount } = get();
    if (!isTvaEnabled) return 0;

    const subtotal = get().getSubtotal();
    const discountedSubtotal = Math.max(0, subtotal - globalDiscount);
    // Standard 19% Algerian TVA
    return Math.round(discountedSubtotal * 0.19 * 100) / 100;
  },

  getTotalAmount: () => {
    const subtotal = get().getSubtotal();
    const { globalDiscount } = get();
    const discountedSubtotal = Math.max(0, subtotal - globalDiscount);
    const tax = get().getTaxTotal();
    return Math.round((discountedSubtotal + tax) * 100) / 100;
  },

  getItemCount: () => {
    const { cart } = get();
    return cart.reduce((acc, item) => acc + item.quantity, 0);
  },
}));

// Re-export loyalty utilities for consumers that imported from posStore
export { calculateLoyaltyRate, calculateLoyaltyDiscount } from '@/lib/loyalty';
