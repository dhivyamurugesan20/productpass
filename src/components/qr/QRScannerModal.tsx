import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, CameraOff, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../common/Modal';
import { extractProductIdFromScan } from '../../utils/formatters';

interface QRScannerModalProps {
  open: boolean;
  onClose: () => void;
}

export function QRScannerModal({ open, onClose }: QRScannerModalProps) {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const initTimerRef = useRef<number | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualId, setManualId] = useState('');

  const stopCamera = () => {
    if (initTimerRef.current !== null) {
      window.clearTimeout(initTimerRef.current);
      initTimerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!open) {
      stopCamera();
      setCameraError(null);
      return;
    }
    return () => stopCamera();
  }, [open]);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera access is not supported in this browser. Use manual entry below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      initTimerRef.current = window.setTimeout(() => {
        initTimerRef.current = null;
        if (videoRef.current && streamRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {
            setCameraError('Could not start video preview. Use manual entry below.');
          });
          scanFrame();
        }
      }, 60);
    } catch {
      setCameraError('Camera permission was denied or unavailable. Enter the product ID below instead.');
    }
  };

  const scanFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });
        if (code && code.data) {
          const parsedId = extractProductIdFromScan(code.data);
          stopCamera();
          onClose();
          navigate(`/verify/${encodeURIComponent(parsedId)}?method=qr`);
          return;
        }
      }
    }
    rafRef.current = requestAnimationFrame(scanFrame);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = extractProductIdFromScan(manualId);
    if (!cleaned) return;
    stopCamera();
    onClose();
    navigate(`/verify/${encodeURIComponent(cleaned)}?method=manual`);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Scan or Enter Product Identity"
      description="Use your device camera to scan a ProductPass QR label, or enter a Product ID or serial number."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-slate-950 overflow-hidden aspect-[4/3] relative flex items-center justify-center">
          {cameraActive ? (
            <>
              <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
              <div className="absolute inset-8 border-2 border-white/70 rounded-xl pointer-events-none" />
              <canvas ref={canvasRef} className="hidden" />
            </>
          ) : (
            <div className="text-center px-6 text-slate-300">
              <Camera className="w-8 h-8 mx-auto mb-2 text-slate-400" />
              <p className="text-xs leading-relaxed">
                {cameraError || 'Click below to enable the camera QR scanner.'}
              </p>
              <button
                type="button"
                onClick={startCamera}
                className="mt-3 px-4 py-2 text-xs font-medium text-slate-900 bg-white rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                Enable Camera Scanner
              </button>
            </div>
          )}
          {cameraActive && (
            <button
              type="button"
              onClick={stopCamera}
              className="absolute bottom-3 right-3 px-3 py-1.5 text-xs font-medium bg-slate-900/90 text-white rounded-lg inline-flex items-center gap-1.5 hover:bg-slate-800 cursor-pointer"
            >
              <CameraOff className="w-3.5 h-3.5" />
              Stop
            </button>
          )}
        </div>

        <div className="border-t border-slate-200 pt-4">
          <form onSubmit={handleManualSubmit} className="space-y-2.5">
            <label className="block text-xs font-medium text-slate-700">
              Manual Product ID or Serial Number
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={manualId}
                  onChange={(e) => setManualId(e.target.value)}
                  placeholder="e.g. PP-2026-1001"
                  className="w-full h-9 pl-9 pr-3 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="h-9 px-4 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 cursor-pointer whitespace-nowrap"
              >
                Verify
              </button>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[11px] text-slate-500">
              <span>Quick test:</span>
              <button
                type="button"
                onClick={() => setManualId('PP-2026-1001')}
                className="font-mono text-indigo-600 hover:underline cursor-pointer"
              >
                PP-2026-1001
              </button>
              <button
                type="button"
                onClick={() => setManualId('PP-2026-1020')}
                className="font-mono text-red-600 hover:underline cursor-pointer"
              >
                PP-2026-1020
              </button>
              <button
                type="button"
                onClick={() => setManualId('PP-UNKNOWN-99')}
                className="font-mono text-slate-600 hover:underline cursor-pointer"
              >
                PP-UNKNOWN-99
              </button>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
}
