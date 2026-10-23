'use client';

import React from 'react';
import { Camera, X } from 'lucide-react';
import { CameraBarcodeScanner } from './CameraBarcodeScanner';
import { playScanSound } from '@/lib/sound';

interface QuickCameraScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBarcodeDetected: (barcode: string) => void;
  title?: string;
}

export const QuickCameraScannerModal: React.FC<QuickCameraScannerModalProps> = ({
  isOpen,
  onClose,
  onBarcodeDetected,
  title = 'Scan Physical Barcode',
}) => {
  if (!isOpen) return null;

  const handleScan = (code: string) => {
    if (!code) return;
    playScanSound('success');
    onBarcodeDetected(code.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden text-zinc-100 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-100">{title}</h3>
              <p className="text-[11px] text-zinc-400">Aim camera at product packaging barcode</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-200 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera stream */}
        <div className="p-4">
          <CameraBarcodeScanner
            onScanSuccess={handleScan}
            isScanning={isOpen}
            cooldownMs={1000}
          />
          <p className="text-center text-[11px] text-zinc-400 mt-3">
            Barcode is automatically captured and entered into the form.
          </p>
        </div>

        {/* Footer */}
        <div className="p-3 bg-zinc-950/80 border-t border-zinc-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-xl transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
