import React, { useId, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Printer, Copy, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { getVerificationUrl } from '../../utils/formatters';
import { downloadQrFromContainer } from '../../utils/qrDownload';
import { useToast } from '../../context/ToastContext';

interface QRCodePanelProps {
  product: Product;
  size?: number;
  showPrintHeader?: boolean;
}

export function QRCodePanel({ product, size = 188, showPrintHeader = true }: QRCodePanelProps) {
  const qrContainerRef = useRef<HTMLDivElement>(null);
  const verifyUrlInputId = useId();
  const { showToast } = useToast();
  const verifyUrl = getVerificationUrl(product.id);

  const handleDownload = () => {
    const ok = downloadQrFromContainer(qrContainerRef.current, `ProductPass-${product.id}`, {
      title: product.name,
      productId: product.id,
      serialNumber: product.serialNumber,
    });
    if (ok) {
      showToast('QR code downloaded', `Saved ProductPass-${product.id}.png`, 'success');
    } else {
      showToast('Download failed', 'Could not export QR code image.', 'error');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      showToast('Verification link copied', verifyUrl, 'info');
    } catch {
      showToast('Copy unavailable', 'Select and copy the URL below manually.', 'warning');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="surface-card rounded-2xl p-5">
      <div
        ref={qrContainerRef}
        className="qr-print-area flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-lg p-6"
      >
        {showPrintHeader && (
          <div className="text-center mb-3">
            <p className="text-xs font-semibold tracking-wide text-slate-900 font-display">
              ProductPass Digital Identity
            </p>
            <p className="text-[11px] text-slate-500 font-mono mt-0.5">{product.id}</p>
          </div>
        )}
        <div className="bg-white p-3.5 rounded-lg border border-slate-200">
          <QRCodeSVG
            value={verifyUrl}
            size={size}
            level="H"
            fgColor="#0b162c"
            bgColor="#ffffff"
          />
        </div>
        <div className="text-center mt-3">
          <p className="text-xs font-semibold text-slate-900">{product.name}</p>
          <p className="text-[11px] font-mono text-slate-500 mt-0.5">SN: {product.serialNumber}</p>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor={verifyUrlInputId} className="block text-[11px] font-medium text-slate-500 mb-1">
          Verification URL
        </label>
        <div className="flex items-center gap-2">
          <input
            id={verifyUrlInputId}
            type="text"
            readOnly
            value={verifyUrl}
            className="flex-1 h-9 px-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-700 truncate"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            title="Copy link"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mt-4">
        <button
          type="button"
          onClick={handleDownload}
          className="h-9 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Download PNG
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="h-9 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
        >
          <Printer className="w-3.5 h-3.5" />
          Print Label
        </button>
      </div>

      <Link
        to={`/verify/${encodeURIComponent(product.id)}`}
        className="mt-2.5 h-9 w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-700 bg-indigo-50/70 border border-indigo-200/70 rounded-lg hover:bg-indigo-50 whitespace-nowrap"
      >
        <ExternalLink className="w-3.5 h-3.5" />
        Open Public Verification Page
      </Link>
    </div>
  );
}
