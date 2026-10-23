'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ScanBarcode,
  Keyboard,
  X,
  Zap,
  Camera,
  CheckCircle2,
  AlertCircle,
  ShoppingCart,
  Check,
} from 'lucide-react';
import { Product } from '@/types';
import { CameraBarcodeScanner } from './CameraBarcodeScanner';
import { playScanSound } from '@/lib/sound';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onProductScanned: (product: Product) => void;
}

interface ScannedItemEntry {
  product: Product;
  id: number;
}

interface FloatingToast {
  message: string;
  subtext?: string;
  type: 'success' | 'error';
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  products,
  onProductScanned,
}) => {
  const [manualCode, setManualCode] = useState('');
  const [activeTab, setActiveTab] = useState<'camera' | 'manual'>('camera');
  const [sessionCount, setSessionCount] = useState<number>(0);
  const [recentScans, setRecentScans] = useState<ScannedItemEntry[]>([]);
  const [toast, setToast] = useState<FloatingToast | null>(null);

  // ── O(1) Hash Map: (barcode | sku).toLowerCase() → Product ────────────────
  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    products.forEach((p) => {
      if (p.barcode) map.set(p.barcode.trim().toLowerCase(), p);
      if (p.sku) map.set(p.sku.trim().toLowerCase(), p);
    });
    return map;
  }, [products]);

  // Keep latest callback ref to prevent stale closures inside scanning loop
  const onProductScannedRef = useRef(onProductScanned);
  useEffect(() => {
    onProductScannedRef.current = onProductScanned;
  }, [onProductScanned]);

  // ── Smart Cooldown: Ignore identical barcode within 1.5 seconds ────────────
  const lastScannedRef = useRef<{ code: string; timestamp: number }>({ code: '', timestamp: 0 });

  // Reset session count whenever modal is opened fresh
  useEffect(() => {
    if (isOpen) {
      setSessionCount(0);
      setRecentScans([]);
      setToast(null);
      lastScannedRef.current = { code: '', timestamp: 0 };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // ── Continuous Scan Handler ───────────────────────────────────────────────
  const handleContinuousScan = (barcode: string) => {
    const cleanCode = barcode.trim();
    if (!cleanCode) return;

    const now = Date.now();
    const normalized = cleanCode.toLowerCase();

    // Cooldown check: ignore the exact same barcode if scanned within the last 1.5s
    if (normalized === lastScannedRef.current.code && now - lastScannedRef.current.timestamp < 1500) {
      return;
    }

    lastScannedRef.current = { code: normalized, timestamp: now };

    // 1. O(1) in-memory lookup
    const matched = productMap.get(normalized);

    if (matched) {
      // 2. Add to cart immediately
      if (onProductScannedRef.current) {
        onProductScannedRef.current(matched);
      }

      // 3. Audio & Haptic feedback
      playScanSound('success');
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate(50); // Short phone buzz feedback
        } catch {}
      }

      // 4. Update session stats
      setSessionCount((prev) => prev + 1);
      setRecentScans((prev) => [{ product: matched, id: Date.now() }, ...prev.slice(0, 3)]);

      // 5. Show floating non-blocking toast (camera stays active!)
      setToast({
        message: `Added: ${matched.name}`,
        subtext: `${matched.barcode || matched.sku} · ${matched.sellingPrice.toFixed(2)} DZD`,
        type: 'success',
      });

      setTimeout(() => {
        setToast((cur) => (cur?.message === `Added: ${matched.name}` ? null : cur));
      }, 1500);

      setManualCode('');
    } else {
      // Unknown barcode feedback
      playScanSound('error');
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate([40, 60, 40]);
        } catch {}
      }

      setToast({
        message: `Unknown Barcode: "${cleanCode}"`,
        subtext: 'Product not found in inventory',
        type: 'error',
      });

      setTimeout(() => {
        setToast((cur) => (cur?.message.includes(cleanCode) ? null : cur));
      }, 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden text-zinc-100 flex flex-col max-h-[92vh]">
        {/* ── Modal Header ─────────────────────────────────────────────── */}
        <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shadow-inner">
              <ScanBarcode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-zinc-100">Continuous Multi-Scan</h3>
                {sessionCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 animate-in zoom-in-95">
                    <Check className="w-3 h-3" />
                    {sessionCount} added
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Scan multiple items in a row without closing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Finish Button in Header */}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 min-h-[40px] rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition flex items-center gap-1.5"
            >
              <span>Done</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-zinc-400 hover:text-zinc-100 p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-zinc-800 transition"
              title="Close Scanner"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── Mode Tabs ────────────────────────────────────────────────── */}
        <div className="p-2.5 bg-zinc-950/70 border-b border-zinc-800 flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('camera')}
            className={`flex-1 py-2 px-3 min-h-[42px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
              activeTab === 'camera'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Hardware Camera</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-2 px-3 min-h-[42px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
              activeTab === 'manual'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Keyboard className="w-4 h-4" />
            <span>USB Gun / Keyboard</span>
          </button>
        </div>

        {/* ── Body Container ───────────────────────────────────────────── */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {/* Active Camera Viewport */}
          {activeTab === 'camera' && (
            <div className="relative">
              <CameraBarcodeScanner
                onScanSuccess={handleContinuousScan}
                isScanning={isOpen && activeTab === 'camera'}
                cooldownMs={1500}
              />

              {/* ── Non-Blocking Floating Toast Over Viewport ─────────── */}
              {toast && (
                <div
                  className={`absolute bottom-3 inset-x-3 z-40 p-3 rounded-2xl backdrop-blur-md shadow-2xl border flex items-center gap-3 animate-in slide-in-from-bottom-2 duration-200 ${
                    toast.type === 'success'
                      ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200 shadow-emerald-950/50'
                      : 'bg-rose-950/90 border-rose-500/40 text-rose-200 shadow-rose-950/50'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      toast.type === 'success'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {toast.type === 'success' ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <AlertCircle className="w-5 h-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate text-white">{toast.message}</p>
                    {toast.subtext && (
                      <p className="text-[10px] opacity-80 font-mono truncate">{toast.subtext}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Manual Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleContinuousScan(manualCode);
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <input
                type="text"
                autoFocus={activeTab === 'manual'}
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="Scan with USB barcode gun or type code..."
                className="w-full pl-3 pr-8 py-3 min-h-[44px] bg-zinc-800 border border-zinc-700 rounded-xl text-xs font-mono text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500"
              />
              <Keyboard className="w-4 h-4 text-zinc-500 absolute right-3 top-3.5" />
            </div>
            <button
              type="submit"
              className="px-5 py-3 min-h-[44px] bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>Add</span>
            </button>
          </form>

          {/* ── Live Scanned Feed (Recent Items in this Session) ───────── */}
          {recentScans.length > 0 && (
            <div className="p-3 bg-zinc-950/60 border border-zinc-800/80 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-400">
                <span className="flex items-center gap-1.5 text-zinc-300">
                  <ShoppingCart className="w-3.5 h-3.5 text-emerald-400" />
                  Scanned this session ({sessionCount}):
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">Camera active</span>
              </div>
              <div className="space-y-1.5">
                {recentScans.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                      <span className="text-zinc-200 font-medium truncate">{entry.product.name}</span>
                    </div>
                    <span className="font-mono text-emerald-400 font-bold shrink-0 ml-2">
                      {entry.product.sellingPrice.toFixed(2)} DZD
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Simulation Presets */}
          <div>
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block mb-2">
              ⚡ Quick Simulation Presets:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {products.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleContinuousScan(p.barcode || p.sku)}
                  className="p-2.5 min-h-[44px] bg-zinc-800/60 hover:bg-zinc-800 border border-zinc-700/60 rounded-xl text-left text-xs transition group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-indigo-400 font-bold text-[10px]">
                      {p.barcode || p.sku}
                    </span>
                    <Zap className="w-3.5 h-3.5 text-zinc-500 group-hover:text-amber-400" />
                  </div>
                  <p className="text-zinc-300 font-medium truncate text-[11px] mt-0.5">{p.name}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Modal Footer: Dedicated Large Finish Button ──────────────── */}
        <div className="p-4 bg-zinc-950/90 border-t border-zinc-800 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-zinc-400 hidden sm:block">
            {sessionCount === 0 ? (
              <span>Ready to scan items</span>
            ) : (
              <span className="text-emerald-400 font-medium">
                ✓ {sessionCount} item{sessionCount === 1 ? '' : 's'} added to cart
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-3 min-h-[46px] bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Finish Scanning {sessionCount > 0 ? `(${sessionCount})` : ''}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
