import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, ArrowLeftRight, Package, ScanLine } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader, SearchBar, EmptyState } from '../../components/common/UIControls';
import { ProductImage } from '../../components/common/ProductImage';
import { StatusBadge } from '../../components/common/StatusBadge';
import { QRScannerModal } from '../../components/qr/QRScannerModal';
import { getWarrantyState } from '../../utils/warranty';
import { formatDate } from '../../utils/formatters';

export function MyProductsPage() {
  const { user } = useAuth();
  const { products, serviceRecords } = useData();
  const [search, setSearch] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);

  const owned = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const isMine =
        p.currentOwnerId === user?.id ||
        (user?.email && p.currentOwnerEmail?.toLowerCase() === user.email.toLowerCase());
      if (!isMine) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.serialNumber.toLowerCase().includes(q)
      );
    });
  }, [products, user, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Products"
        subtitle="Hardware items currently verified under your ownership."
        actions={
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <ScanLine className="w-3.5 h-3.5" />
            Scan & Verify
          </button>
        }
      />

      <SearchBar value={search} onChange={setSearch} className="max-w-md" />

      {owned.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No owned products found"
          description="Products transferred to your email address or assigned at registration will appear here."
          action={
            search.trim() ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="h-9 px-4 inline-flex items-center text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                Clear Search
              </button>
            ) : (
              <Link
                to="/transfers"
                className="h-9 px-4 inline-flex items-center text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
              >
                Check Incoming Transfers
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {owned.map((p) => {
            const wState = getWarrantyState(p.warrantyEndDate);
            const repairs = serviceRecords.filter((s) => s.productId === p.id).length;
            return (
              <div
                key={p.id}
                className="surface-card rounded-2xl overflow-hidden flex flex-col"
              >
                <ProductImage
                  src={p.imageUrl}
                  alt={p.name}
                  category={p.category}
                  className="w-full h-44"
                />
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-slate-500">{p.id}</span>
                      <StatusBadge status={wState} />
                    </div>
                    <Link
                      to={`/products/${encodeURIComponent(p.id)}`}
                      className="block text-base font-semibold text-slate-900 hover:text-indigo-600 mt-1"
                    >
                      {p.name}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {p.brand} · SN: <span className="font-mono">{p.serialNumber}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-2 tabular-nums">
                      Warranty ends {formatDate(p.warrantyEndDate)} · {repairs} service{' '}
                      {repairs === 1 ? 'record' : 'records'}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2">
                    <Link
                      to={`/products/${encodeURIComponent(p.id)}/qr`}
                      className="h-9 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      QR Code
                    </Link>
                    <Link
                      to={`/transfers?product=${encodeURIComponent(p.id)}`}
                      className="h-9 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-700 bg-indigo-50/70 border border-indigo-200/70 rounded-lg hover:bg-indigo-50 whitespace-nowrap"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      Transfer
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <QRScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} />
    </div>
  );
}
