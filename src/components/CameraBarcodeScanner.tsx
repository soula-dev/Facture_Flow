'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Zap,
  AlertCircle,
  RefreshCw,
  SwitchCamera,
  CheckCircle2,
  Keyboard,
  Camera,
  Sparkles,
} from 'lucide-react';
import { playScanSound } from '@/lib/sound';

interface CameraBarcodeScannerProps {
  onScanSuccess: (decodedText: string) => void;
  isScanning?: boolean;
  cooldownMs?: number;
}

export const CameraBarcodeScanner: React.FC<CameraBarcodeScannerProps> = ({
  onScanSuccess,
  isScanning = true,
  cooldownMs = 1500,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoTrackRef = useRef<MediaStreamTrack | null>(null);
  const detectorRef = useRef<any>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const html5QrRef = useRef<any>(null);
  const fallbackDivId = useRef(`qr-scanner-${Math.random().toString(36).slice(2)}`);

  const [mode, setMode] = useState<'native' | 'html5qrcode' | 'manual' | null>(null);
  const [hasCameraError, setHasCameraError] = useState<string | null>(null);
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [flashActive, setFlashActive] = useState(false);
  const [detectedBadge, setDetectedBadge] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [debugInfo, setDebugInfo] = useState<string>('');

  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);

  const lastScanTimeRef = useRef<number>(0);
  const lastScannedCodeRef = useRef<string>('');
  const isMountedRef = useRef<boolean>(true);
  const isDetectingRef = useRef<boolean>(false);

  const onScanSuccessRef = useRef(onScanSuccess);
  useEffect(() => {
    onScanSuccessRef.current = onScanSuccess;
  }, [onScanSuccess]);

  // ── Success Match Handler (Continuous Multi-Scan) ──────────────────────
  const handleMatch = (code: string) => {
    const trimmed = code.trim();
    if (!trimmed || !isMountedRef.current) return;

    const now = Date.now();
    // Cooldown check: ignore the exact same barcode if scanned within cooldownMs (1.5s)
    if (
      trimmed.toLowerCase() === lastScannedCodeRef.current.toLowerCase() &&
      now - lastScanTimeRef.current < cooldownMs
    ) {
      return;
    }

    lastScanTimeRef.current = now;
    lastScannedCodeRef.current = trimmed;

    console.log('⚡ BARCODE DETECTED:', trimmed);

    // Provide momentary visual feedback without halting the camera loop
    setFlashActive(true);
    setDetectedBadge(trimmed);
    setTimeout(() => {
      if (isMountedRef.current) {
        setFlashActive(false);
        setDetectedBadge(null);
      }
    }, 450);

    onScanSuccessRef.current(trimmed);
  };

  // ── Enumerate Video Input Devices ───────────────────────────────────────
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const tmp = await navigator.mediaDevices.getUserMedia({ video: true }).catch(() => null);
        tmp?.getTracks().forEach((t) => t.stop());

        const devices = await navigator.mediaDevices.enumerateDevices();
        const vids = devices.filter((d) => d.kind === 'videoinput');
        if (!active) return;
        setCameras(vids);
        const back = vids.find((d) => /back|rear|environment/i.test(d.label));
        setSelectedCameraId(vids.length > 0 ? (back?.deviceId ?? vids[0].deviceId) : 'environment');
      } catch {
        if (active) setSelectedCameraId('environment');
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // ── Flashlight (Torch) Control ──────────────────────────────────────────
  const toggleFlashlight = async (enable?: boolean) => {
    const nextState = enable !== undefined ? enable : !torchOn;
    try {
      if (videoTrackRef.current) {
        await (videoTrackRef.current as any).applyConstraints({
          advanced: [{ torch: nextState }],
        });
        setTorchOn(nextState);
        console.log(`[Torch] Flashlight ${nextState ? 'ENABLED' : 'DISABLED'}`);
      }
    } catch (err) {
      console.warn('[Torch] Flashlight not supported on this device/browser:', err);
    }
  };

  // ── Main Camera Scanner Lifecycle ───────────────────────────────────────
  useEffect(() => {
    if (!isScanning || !selectedCameraId) return;

    isMountedRef.current = true;
    setIsInitializing(true);
    setHasCameraError(null);
    setFlashActive(false);
    isDetectingRef.current = false;
    detectorRef.current = null;

    const stopAll = () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
        animFrameIdRef.current = null;
      }
      if (videoTrackRef.current) {
        try {
          (videoTrackRef.current as any).applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
        } catch {}
        videoTrackRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      if (html5QrRef.current) {
        html5QrRef.current.stop().catch(() => {});
        html5QrRef.current = null;
      }
      setTorchOn(false);
    };

    stopAll();

    const handleCameraError = (err: any) => {
      if (!isMountedRef.current) return;
      setIsInitializing(false);
      const msg: string = err?.message || String(err);
      console.error('[Scanner] Camera error:', msg);
      if (/NotAllowedError|Permission/i.test(msg)) {
        setHasCameraError('Camera access denied. Please click the camera icon in your browser address bar to allow access.');
      } else if (/NotFoundError|DevicesNotFound/i.test(msg)) {
        setHasCameraError('No camera found on this device. You can type the barcode manually below.');
        setMode('manual');
      } else if (/NotReadableError|Could not start video/i.test(msg)) {
        setHasCameraError('Camera is already in use by another app or tab. Please close it and retry.');
      } else {
        setHasCameraError(`Camera error: ${msg}`);
      }
    };

    const start = async () => {
      // 1. Request camera stream
      const constraints: MediaStreamConstraints = {
        audio: false,
        video:
          selectedCameraId && selectedCameraId !== 'environment' && selectedCameraId !== 'user'
            ? {
                deviceId: { exact: selectedCameraId },
                width: { ideal: 1280 },
                height: { ideal: 720 },
              }
            : {
                facingMode: { ideal: 'environment' },
                width: { ideal: 1280 },
                height: { ideal: 720 },
              },
      };

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints).catch(() =>
          navigator.mediaDevices.getUserMedia({
            audio: false,
            video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
          })
        );
      } catch (err: any) {
        handleCameraError(err);
        return;
      }

      if (!isMountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      videoTrackRef.current = track || null;

      // Check for Torch / Flashlight hardware capability
      try {
        const caps = track?.getCapabilities ? (track.getCapabilities() as any) : null;
        if (caps && 'torch' in caps) {
          setHasTorch(true);
        } else {
          const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
          if (isMobileDevice) {
            setHasTorch(true);
          }
        }
      } catch {
        setHasTorch(false);
      }

      // Attach stream to <video> element
      if (!videoRef.current) return;
      videoRef.current.srcObject = stream;
      await videoRef.current.play().catch(() => {});

      // Wait until video has sufficient data frames
      await new Promise<void>((resolve) => {
        const check = () => {
          if (!videoRef.current) {
            resolve();
            return;
          }
          if (videoRef.current.readyState >= 2 && videoRef.current.videoWidth > 0) {
            resolve();
            return;
          }
          setTimeout(check, 80);
        };
        check();
      });

      if (!isMountedRef.current) return;

      // ── Step 2: Native BarcodeDetector (Hardware-Accelerated ML) ─────────
      const isNativeSupported = 'BarcodeDetector' in window;
      console.log('[Scanner] Native BarcodeDetector supported:', isNativeSupported);

      if (isNativeSupported) {
        try {
          const supportedFormats: string[] = typeof (window as any).BarcodeDetector.getSupportedFormats === 'function'
            ? await (window as any).BarcodeDetector.getSupportedFormats()
            : ['ean_13', 'ean_8', 'code_128', 'upc_a', 'upc_e', 'code_39'];

          const targetFormats = ['ean_13', 'ean_8', 'code_128', 'upc_a', 'upc_e', 'code_39'];
          const activeFormats = targetFormats.filter((fmt) => supportedFormats.includes(fmt));
          const formatsToUse = activeFormats.length > 0 ? activeFormats : supportedFormats;

          console.log('[Scanner] Native detector active with formats:', formatsToUse);
          setDebugInfo(`Hardware AI Detector · ${formatsToUse.join(', ')}`);

          detectorRef.current = new (window as any).BarcodeDetector({ formats: formatsToUse });
          setMode('native');
          setIsInitializing(false);

          // ── requestAnimationFrame Continuous Detection Loop ─────────────
          const scanFrame = async () => {
            if (!isMountedRef.current) return;

            const videoElement = videoRef.current;
            if (
              videoElement &&
              videoElement.readyState >= 2 &&
              videoElement.videoWidth > 0 &&
              !isDetectingRef.current
            ) {
              isDetectingRef.current = true;
              try {
                const barcodes = await detectorRef.current.detect(videoElement);
                if (barcodes && barcodes.length > 0) {
                  const rawValue = barcodes[0].rawValue;
                  if (rawValue) {
                    console.log('⚡ Native BarcodeDetector hit:', rawValue, `(${barcodes[0].format})`);
                    handleMatch(rawValue);
                  }
                }
              } catch {
                // Ignore transient frame read errors during camera movement / refocusing
              } finally {
                isDetectingRef.current = false;
              }
            }

            if (isMountedRef.current) {
              animFrameIdRef.current = requestAnimationFrame(scanFrame);
            }
          };

          animFrameIdRef.current = requestAnimationFrame(scanFrame);
        } catch (detectorErr: any) {
          console.warn('[Scanner] Native detector failed, falling back to html5-qrcode:', detectorErr);
          await startHtml5Qrcode(stream);
        }
      } else {
        console.log('[Scanner] BarcodeDetector not available, using html5-qrcode fallback');
        await startHtml5Qrcode(stream);
      }
    };

    // ── Fallback Scanner: html5-qrcode ──────────────────────────────────
    const startHtml5Qrcode = async (stream: MediaStream) => {
      try {
        const mod = await import('html5-qrcode');
        const { Html5Qrcode } = mod;

        setMode('html5qrcode');
        setDebugInfo('html5-qrcode fallback');

        // Stop custom stream so html5-qrcode can manage its own lifecycle
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        videoTrackRef.current = null;

        const scanner = new Html5Qrcode(fallbackDivId.current, { verbose: false });
        html5QrRef.current = scanner;

        const camConfig =
          selectedCameraId && selectedCameraId !== 'environment' && selectedCameraId !== 'user'
            ? { deviceId: { exact: selectedCameraId } }
            : { facingMode: 'environment' };

        await scanner.start(
          camConfig,
          {
            fps: 15,
            qrbox: { width: 280, height: 160 },
            experimentalFeatures: { useBarCodeDetectorIfSupported: true },
          } as any,
          (decodedText: string) => {
            console.log('✅ html5-qrcode detected:', decodedText);
            handleMatch(decodedText);
          },
          () => {}
        );

        setIsInitializing(false);
      } catch (err: any) {
        handleCameraError(err);
      }
    };

    start();

    return () => {
      isMountedRef.current = false;
      stopAll();
    };
  }, [isScanning, selectedCameraId, cooldownMs]);

  const switchCamera = () => {
    if (cameras.length <= 1) return;
    const idx = cameras.findIndex((c) => c.deviceId === selectedCameraId);
    setSelectedCameraId(cameras[(idx + 1) % cameras.length].deviceId);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-zinc-950 border border-zinc-800 shadow-2xl flex flex-col items-center justify-center min-h-[280px]">
      {/* ── Native BarcodeDetector Video Feed ─────────────────────────── */}
      <video
        ref={videoRef}
        playsInline
        muted
        className={`w-full h-full min-h-[280px] max-h-[380px] object-contain rounded-2xl ${
          mode === 'html5qrcode' ? 'hidden' : ''
        }`}
      />

      {/* ── html5-qrcode Fallback Container ──────────────────────────── */}
      <div
        id={fallbackDivId.current}
        className={`w-full min-h-[280px] max-h-[380px] rounded-2xl overflow-hidden ${
          mode !== 'html5qrcode' ? 'hidden' : ''
        }`}
      />

      {/* ── High-Contrast Top Control Bar ─────────────────────────────── */}
      {!hasCameraError && !isInitializing && (
        <div className="absolute top-3 inset-x-3 z-30 flex items-center justify-between pointer-events-auto">
          {/* AI Hardware / Engine Indicator Tag */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md border border-white/10 text-[11px] font-medium text-zinc-200 shadow-md">
            {mode === 'native' ? (
              <>
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span className="font-semibold text-indigo-300">Continuous AI Scanner</span>
              </>
            ) : (
              <>
                <Camera className="w-3.5 h-3.5 text-zinc-400" />
                <span className="text-zinc-300">Continuous Camera</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* ⚡ High-Contrast Flashlight (Torch) Toggle Button */}
            <button
              type="button"
              onClick={() => toggleFlashlight()}
              className={`px-3 py-2 min-h-[44px] flex items-center gap-2 rounded-xl text-xs font-bold transition-all shadow-xl backdrop-blur-md cursor-pointer ${
                torchOn
                  ? 'bg-amber-400 text-black border border-amber-300 shadow-amber-400/50 scale-105 ring-2 ring-amber-400/40'
                  : 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-100 border border-zinc-700 hover:border-zinc-500'
              }`}
              title={torchOn ? 'Turn Off Flashlight' : 'Turn On Camera Flashlight (Torch)'}
            >
              <Zap className={`w-4 h-4 ${torchOn ? 'fill-black text-black' : 'text-amber-400 fill-amber-400'}`} />
              <span>{torchOn ? 'Torch ON' : 'Flashlight'}</span>
            </button>

            {/* Switch Camera Button (if multiple cameras detected) */}
            {cameras.length > 1 && (
              <button
                type="button"
                onClick={switchCamera}
                className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl backdrop-blur-md bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 hover:border-zinc-500 transition shadow-lg cursor-pointer"
                title="Switch Camera"
              >
                <SwitchCamera className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Native Scanning Target & Laser Reticle ────────────────────── */}
      {mode === 'native' && !hasCameraError && !isInitializing && (
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-4">
          <div
            className={`relative w-[280px] h-[160px] border-2 rounded-2xl transition-all duration-300 flex items-center justify-center ${
              flashActive
                ? 'border-emerald-400 bg-emerald-500/20 shadow-[0_0_35px_rgba(16,185,129,0.6)] scale-102'
                : 'border-dashed border-indigo-400/80 shadow-[0_0_24px_rgba(99,102,241,0.3)]'
            }`}
          >
            {/* Animated Continuous Laser Beam */}
            <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_14px_#ef4444] animate-pulse" />

            {flashActive && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-bold shadow-lg animate-in zoom-in-95">
                <CheckCircle2 className="w-4 h-4" />
                <span>Added!</span>
              </div>
            )}

            {/* Corner Target Markers */}
            <div className="absolute top-2.5 start-2.5 w-3.5 h-3.5 border-t-2 border-s-2 border-indigo-400 rounded-tl-sm" />
            <div className="absolute top-2.5 end-2.5 w-3.5 h-3.5 border-t-2 border-e-2 border-indigo-400 rounded-tr-sm" />
            <div className="absolute bottom-2.5 start-2.5 w-3.5 h-3.5 border-b-2 border-s-2 border-indigo-400 rounded-bl-sm" />
            <div className="absolute bottom-2.5 end-2.5 w-3.5 h-3.5 border-b-2 border-e-2 border-indigo-400 rounded-br-sm" />
          </div>

          {/* User Prompt Badge */}
          <span
            className={`mt-4 px-4 py-1.5 rounded-full text-[11px] font-semibold border shadow-md transition ${
              flashActive
                ? 'bg-emerald-500/30 text-emerald-300 border-emerald-500/60'
                : 'bg-black/80 backdrop-blur-md text-zinc-200 border-white/10'
            }`}
          >
            {detectedBadge ? `✓ Captured: ${detectedBadge}` : '⚡ Continuous Mode · Scan Multiple Items'}
          </span>
        </div>
      )}

      {/* ── Initializing Camera Spinner ───────────────────────────────── */}
      {isInitializing && !hasCameraError && (
        <div className="absolute inset-0 bg-zinc-950/95 flex flex-col items-center justify-center text-center p-4 z-20">
          <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mb-3" />
          <p className="text-sm font-semibold text-zinc-100">Initializing Hardware Scanner...</p>
          <p className="text-xs text-zinc-400 mt-1">Please allow camera permissions if prompted</p>
        </div>
      )}

      {/* ── Error & Manual Barcode Fallback ───────────────────────────── */}
      {hasCameraError && (
        <div className="p-6 flex flex-col items-center justify-center text-center z-20 w-full">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-3">
            <AlertCircle className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-rose-300 mb-1">Camera Stream Inactive</p>
          <p className="text-xs text-zinc-400 max-w-xs mb-5">{hasCameraError}</p>

          <div className="w-full max-w-xs">
            <p className="text-xs text-zinc-400 mb-2 flex items-center gap-1.5 justify-center">
              <Keyboard className="w-3.5 h-3.5" /> Type or paste barcode:
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && manualInput.trim()) {
                    handleMatch(manualInput.trim());
                    setManualInput('');
                  }
                }}
                placeholder="e.g. 6135534000036"
                className="flex-1 px-3 py-2 text-xs bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                autoFocus
              />
              <button
                type="button"
                onClick={() => {
                  if (manualInput.trim()) {
                    handleMatch(manualInput.trim());
                    setManualInput('');
                  }
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition"
              >
                Scan
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setHasCameraError(null);
              setIsInitializing(true);
              setMode(null);
              setSelectedCameraId((p) => (p === 'environment' ? 'user' : 'environment'));
            }}
            className="mt-4 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-semibold border border-zinc-700 transition"
          >
            Retry Camera
          </button>
        </div>
      )}
    </div>
  );
};
