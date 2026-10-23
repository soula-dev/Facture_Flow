import { Client, CartItem } from '@/types';

// ── Loyalty Tier Thresholds ──────────────────────────────────────────
export const LOYALTY_TIERS = {
  VIP:    { minVisits: 50, rate: 0.10, label: '⭐ VIP',    discount: '10%' },
  Gold:   { minVisits: 20, rate: 0.05, label: '🥇 Gold',   discount: '5%'  },
  Silver: { minVisits:  5, rate: 0.03, label: '🥈 Silver', discount: '3%'  },
  Standard: { minVisits: 0, rate: 0, label: 'Standard', discount: '0%' },
} as const;

export type LoyaltyTierKey = keyof typeof LOYALTY_TIERS;

// ── Helpers ──────────────────────────────────────────────────────────

/** Returns true if the client is the walk-in / anonymous customer */
export const isWalkInClient = (client: Client | null | undefined): boolean => {
  if (!client) return true;
  return client.id === 'client-walkin' || client.loyaltyCode === 'WALK-IN';
};

/** Determine the loyalty tier key for a client */
export const getLoyaltyTierKey = (client: Client | null | undefined): LoyaltyTierKey => {
  if (!client || isWalkInClient(client)) return 'Standard';
  const visits = client.totalVisits || 0;
  const tier = client.loyaltyTier;

  if (visits >= 50 || tier === 'VIP') return 'VIP';
  if (visits >= 20 || tier === 'Gold') return 'Gold';
  if (visits >= 5  || tier === 'Silver') return 'Silver';
  return 'Standard';
};

/** Get the full tier config object for a client */
export const getLoyaltyTier = (client: Client | null | undefined) => {
  return LOYALTY_TIERS[getLoyaltyTierKey(client)];
};

/** Calculate the loyalty discount rate (0–0.10) for a client */
export const calculateLoyaltyRate = (client: Client | null | undefined): number => {
  return getLoyaltyTier(client).rate;
};

/** Compute the cart subtotal (after per-item discounts, before global discount) */
export const calculateCartSubtotal = (cart: CartItem[]): number => {
  return cart.reduce((acc, item) => {
    let itemTotal = item.unitPrice * item.quantity;
    if (item.discount > 0) {
      if (item.discountType === 'percentage') {
        itemTotal -= (itemTotal * item.discount) / 100;
      } else {
        itemTotal -= Math.min(itemTotal, item.discount);
      }
    }
    return acc + Math.max(0, itemTotal);
  }, 0);
};

/** Calculate the DA amount of auto-loyalty discount for a cart */
export const calculateLoyaltyDiscount = (client: Client | null | undefined, cart: CartItem[]): number => {
  const rate = calculateLoyaltyRate(client);
  if (rate === 0) return 0;
  const subtotal = calculateCartSubtotal(cart);
  return Math.round(subtotal * rate * 100) / 100;
};

/** Determine the next loyalty tier after a visit increment */
export const getNextLoyaltyTier = (currentVisits: number): LoyaltyTierKey => {
  const nextVisits = currentVisits + 1;
  if (nextVisits >= 50) return 'VIP';
  if (nextVisits >= 20) return 'Gold';
  if (nextVisits >= 5) return 'Silver';
  return 'Standard';
};
