import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ShieldCheck,
  ShieldAlert,
  HelpCircle,
  Search,
  ScanLine,
  Calendar,
  Wrench,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { PublicNavbar, PublicFooter } from '../../components/layout/PublicLayout';
import { useData } from '../../context/DataContext';
import { formatDate, getVerificationUrl, maskSerialNumber } from '../../utils/formatters';
import { getDaysUntil, getWarrantyProgress, getWarrantyState } from '../../utils/warranty';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ProductImage } from '../../components/common/ProductImage';
import { QRScannerModal } from '../../components/qr/QRScannerModal';
import type { Product } from '../../types';

export function PublicVerifyPage() {
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { verifyProductById, serviceRecords } = useData();

  const [query, setQuery] = useState(productId || '');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [result, setResult] = useState<{
    product: Product | null;
    status: 'Verified Product' | 'Unregistered Product' | 'Suspicious or Invalid Identity';
  } | null>(null);

  const lastVerifiedKeyRef = useRef<string>('');

  useEffect(() => {
    let id = '';
    if (productId) {
      try {
        id = decodeURIComponent(productId);
      } catch {
        id = productId;
      }
    }
    setQuery(id);
    if (!id) {
      setResult(null);
      return;
    }
    const methodParam = searchParams.get('method');
    const method =
      methodParam === 'qr' ? 'QR Scan' : methodParam === 'manual' ? 'Manual Entry' : 'Direct Link';
    const key = `${id}:${method}`;
    if (lastVerifiedKeyRef.current === key) return;
    lastVerifiedKeyRef.current = key;

    const out = verifyProductById(id, method);
    setResult({ product: out.product, status: out.result });
  }, [productId, searchParams, verifyProductById]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) return;
    lastVerifiedKeyRef.current = '';
    navigate(`/verify/${encodeURIComponent(cleaned)}?method=manual`);
  };

  const product = result?.product ?? null;
  const warrantyState = product ? getWarrantyState(product.warrantyEndDate) : null;
  const warrantyDays = product ? getDaysUntil(product.warrantyEndDate) : 0;
  const warrantyPct = product
    ? getWarrantyProgress(product.warrantyStartDate, product.warrantyEndDate)
    : 0;
  const productServices = product
    ? serviceRecords.filter((s) => s.productId === product.id)
    : [];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicNavbar variant="dark" />

      {/* Dark Verification Header Band */}
      <section className="relative bg-[#050a14] text-white overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-arch-grid-dark opacity-70 pointer-events-none" />
        <div className="absolute inset-0 hero-radial-glow opacity-75 pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-6 py-12 sm:py-16">
          <p className="text-xs font-semibold text-indigo-300 mb-2">Public Authenticity Registry</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight font-display">
            Verify Product Digital Identity
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2.5 max-w-2xl leading-relaxed">
            Scan a ProductPass QR label or enter a Product ID or serial number to inspect factory
            registration, warranty status, and authenticity. Private owner data stays masked.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-7 flex flex-col sm:flex-row gap-2.5 p-2 rounded-xl bg-white/[0.06] border border-white/15 backdrop-blur"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Product ID (e.g. PP-2026-1001) or serial number"
                aria-label="Product ID or serial number"
                className="w-full h-11 pl-10 pr-3 text-sm font-mono bg-transparent text-white placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="h-11 px-4 text-xs font-semibold text-white bg-white/10 border border-white/15 rounded-lg hover:bg-white/15 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ScanLine className="w-4 h-4" />
                Scan QR
              </button>
              <button
                type="submit"
                className="h-11 px-6 text-xs font-semibold text-slate-950 bg-white rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                Verify Identity
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
            <span>Quick lookup:</span>
            {['PP-2026-1001', 'PP-2026-1004', 'PP-2026-1017', 'PP-2026-1020', 'PP-INVALID-01'].map(
              (sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    lastVerifiedKeyRef.current = '';
                    navigate(`/verify/${encodeURIComponent(sample)}?method=manual`);
                  }}
                  className="font-mono text-indigo-300 hover:text-white hover:underline cursor-pointer"
                >
                  {sample}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 sm:py-12">
        {result && (
          <div className="surface-card rounded-2xl overflow-hidden">
            {/* Certificate Verdict Header */}
            <div
              className={`px-6 sm:px-8 py-5 border-b flex items-center justify-between gap-4 flex-wrap ${
                result.status === 'Verified Product'
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : result.status === 'Suspicious or Invalid Identity'
                  ? 'bg-red-50/80 border-red-200'
                  : 'bg-amber-50/80 border-amber-200'
              }`}
            >
              <div className="flex items-center gap-3.5">
                {result.status === 'Verified Product' ? (
                  <ShieldCheck className="w-7 h-7 text-emerald-700 shrink-0" />
                ) : result.status === 'Suspicious or Invalid Identity' ? (
                  <ShieldAlert className="w-7 h-7 text-red-700 shrink-0" />
                ) : (
                  <HelpCircle className="w-7 h-7 text-amber-700 shrink-0" />
                )}
                <div>
                  <h2
                    className={`text-lg font-bold font-display ${
                      result.status === 'Verified Product'
                        ? 'text-emerald-950'
                        : result.status === 'Suspicious or Invalid Identity'
                        ? 'text-red-950'
                        : 'text-amber-950'
                    }`}
                  >
                    {result.status}
                  </h2>
                  <p
                    className={`text-xs mt-0.5 ${
                      result.status === 'Verified Product'
                        ? 'text-emerald-800'
                        : result.status === 'Suspicious or Invalid Identity'
                        ? 'text-red-800'
                        : 'text-amber-800'
                    }`}
                  >
                    {result.status === 'Verified Product'
                      ? 'Authentic factory-registered identity confirmed in the ProductPass ledger.'
                      : result.status === 'Suspicious or Invalid Identity'
                      ? 'Duplicate scan anomaly flagged. Confirm directly with the manufacturer before purchasing.'
                      : 'No finalized verified identity matches this identifier.'}
                  </p>
                </div>
              </div>
              {product && (
                <span className="text-xs font-mono font-medium text-slate-700 tabular-nums">
                  {product.verificationCount} checks logged
                </span>
              )}
            </div>

            {product ? (
              <div className="p-6 sm:p-8 space-y-7">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-start">
                  <div className="md:col-span-5">
                    <ProductImage
                      src={product.imageUrl}
                      alt={product.name}
                      category={product.category}
                      className="w-full h-56 rounded-xl"
                    />
                  </div>
                  <div className="md:col-span-7 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-slate-500">
                        {product.brand} · {product.category}
                      </p>
                      <h3 className="text-2xl font-bold text-slate-950 mt-1 font-display">
                        {product.name}
                      </h3>
                      <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <dl className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                      <div>
                        <dt className="text-slate-500">ProductPass ID</dt>
                        <dd className="font-mono font-semibold text-slate-950 mt-1">
                          {product.id}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Model Number</dt>
                        <dd className="font-mono text-slate-900 mt-1">{product.modelNumber}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Serial (Masked)</dt>
                        <dd className="font-mono text-slate-900 mt-1">
                          {maskSerialNumber(product.serialNumber)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Manufactured</dt>
                        <dd className="text-slate-900 font-medium tabular-nums mt-1">
                          {formatDate(product.manufacturingDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Registration</dt>
                        <dd className="mt-1">
                          <StatusBadge status={product.registrationStatus} />
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Warranty</dt>
                        <dd className="mt-1">
                          {warrantyState && <StatusBadge status={warrantyState} />}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Warranty Meter + QR Verification Badge */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-6 border-t border-slate-200">
                  <div className="md:col-span-8 bg-slate-50 border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-indigo-600" />
                        <p className="text-xs font-semibold text-slate-900">Warranty Coverage</p>
                      </div>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {warrantyDays < 0
                          ? `Ended ${formatDate(product.warrantyEndDate)}`
                          : `${warrantyDays} days remaining`}
                      </span>
                    </div>
                    <div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            warrantyState === 'Expired'
                              ? 'bg-rose-500'
                              : warrantyState === 'Expiring Soon'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${warrantyPct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500 tabular-nums mt-2">
                        <span>Start: {formatDate(product.warrantyStartDate)}</span>
                        <span>Duration: {product.warrantyDurationMonths} months</span>
                        <span>End: {formatDate(product.warrantyEndDate)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600 pt-2 border-t border-slate-200/70">
                      <Wrench className="w-3.5 h-3.5 text-slate-500" />
                      <span>
                        {productServices.length} authorized service{' '}
                        {productServices.length === 1 ? 'record' : 'records'} on file
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col items-center justify-center text-center">
                    <QRCodeSVG
                      value={getVerificationUrl(product.id)}
                      size={96}
                      level="M"
                      fgColor="#050a14"
                    />
                    <p className="text-[11px] font-mono text-slate-500 mt-2.5">{product.id}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 flex-wrap pt-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    Current owner identity and email address are kept private.
                  </span>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Sign in to manage ownership
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="p-10 text-center">
                <p className="text-base font-semibold text-slate-900">
                  Identifier queried: <span className="font-mono">{productId}</span>
                </p>
                <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto leading-relaxed">
                  Verify the printed ProductPass label or contact the brand directly if you believe
                  this unit should be registered.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      <PublicFooter />
      <QRScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} />
    </div>
  );
}
