// ── Toast / Notification Durations ───────────────────────────────────
export const TOAST_MS = {
  short: 2000,
  medium: 3000,
  long: 4000,
} as const;

// ── Hardware Barcode Scanner ─────────────────────────────────────────
/** Max ms gap between keystrokes to treat as hardware-scanner burst (vs human typing) */
export const SCANNER_BURST_THRESHOLD_MS = 70;

/** Min barcode length to consider valid after Enter key */
export const SCANNER_MIN_CODE_LENGTH = 3;

// ── POS Scan Cooldown (Camera) ───────────────────────────────────────
/** Cooldown ms before the same barcode can be re-scanned via camera */
export const CAMERA_SCAN_COOLDOWN_MS = 1500;

// ── Default Walk-In Client ──────────────────────────────────────────
export const WALKIN_CLIENT_ID = 'client-walkin';
export const WALKIN_LOYALTY_CODE = 'WALK-IN';

// ── Default Role Fallback Credentials ────────────────────────────────
export const ROLE_DEFAULT_CREDENTIALS = {
  admin: ['admin123', '1111', '1234'],
  manager: ['manager123', '2222', '9999'],
  cashier: ['cashier123', '3333', '0000'],
  stocker: ['stocker123', '4444'],
} as const;

export function isCredentialValidForRole(role: 'admin' | 'manager' | 'cashier' | 'stocker', credential: string): boolean {
  const allowed = ROLE_DEFAULT_CREDENTIALS[role];
  return allowed ? (allowed as readonly string[]).includes(credential) : false;
}
