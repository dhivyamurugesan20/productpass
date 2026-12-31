import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShieldCheck, AlertTriangle, ArrowLeftRight, ScanLine, History } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/UIControls';
import { StatCard } from '../../components/dashboard/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ProductImage } from '../../components/common/ProductImage';
import { QRScannerModal } from '../../components/qr/QRScannerModal';
import { getWarrantyState } from '../../utils/warranty';
import { formatDate } from '../../utils/formatters';

export function CustomerDashboard() {
  const { user } = useAuth();
  const { products, transfers, serviceRecords } = useData();
  const [scannerOpen, setScannerOpen] = useState(false);

  const myProducts = products.filter(
    (p) =>
      p.currentOwnerId === user?.id ||
      (user?.email && p.currentOwnerEmail?.toLowerCase() === user.email.toLowerCase())
  );

  const activeWarranties = myProducts.filter(
    (p) => getWarrantyState(p.warrantyEndDate) === 'Active'
  ).length;
  const expiringWarranties = myProducts.filter(
    (p) => getWarrantyState(p.warrantyEndDate) === 'Expiring Soon'
  ).length;
  const userEmail = user?.email.toLowerCase() || '';
  const pendingTransfers = transfers.filter(
    (t) =>
      t.status === 'Pending' &&
      Boolean(userEmail) &&
      (t.toOwnerEmail.toLowerCase() === userEmail || t.fromOwnerEmail.toLowerCase() === userEmail)
  );
  const myProductIds = new Set(myProducts.map((p) => p.id));
  const myServices = serviceRecords.filter((s) => myProductIds.has(s.productId));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name.trim().split(' ')[0] || 'Customer'}`}
        subtitle="Manage your verified products, warranty coverage, service history, and ownership transfers."
        actions={
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <ScanLine className="w-3.5 h-3.5" />
            Verify a Product
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="My Products"
          value={myProducts.length}
          hint="Verified ownership"
          icon={Package}
          to="/my-products"
        />
        <StatCard
          label="Active Warranties"
          value={activeWarranties}
          hint="Covered products"
          icon={ShieldCheck}
          to="/warranties"
        />
        <StatCard
          label="Expiring Soon"
          value={expiringWarranties}
          hint="Within next 60 days"
          icon={AlertTriangle}
          to="/warranties"
        />
        <StatCard
          label="Pending Transfers"
          value={pendingTransfers.length}
          hint="Incoming or outgoing"
          icon={ArrowLeftRight}
          to="/transfers"
        />
      </div>

      {/* Incoming transfer banner */}
      {Boolean(userEmail) &&
        pendingTransfers.some((t) => t.toOwnerEmail.toLowerCase() === userEmail) && (
        <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-indigo-950">
              You have pending incoming ownership transfer requests
            </p>
            <p className="text-xs text-indigo-800 mt-0.5">
              Review and accept or reject transfers to update your registered products list.
            </p>
          </div>
          <Link
            to="/transfers"
            className="h-9 px-4 inline-flex items-center justify-center text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            Review Requests
          </Link>
        </div>
      )}

      {/* Owned Products */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900">My Registered Products</h2>
          <Link to="/my-products" className="text-xs font-medium text-indigo-600 hover:underline">
            View all
          </Link>
        </div>

        {myProducts.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center">
            <p className="text-sm font-semibold text-slate-900">No products linked yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Scan a QR label to verify a product or accept an ownership transfer request.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myProducts.slice(0, 6).map((p) => {
              const wState = getWarrantyState(p.warrantyEndDate);
              return (
                <Link
                  key={p.id}
                  to={`/products/${p.id}`}
                  className="surface-card rounded-2xl overflow-hidden hover:border-slate-300 flex flex-col"
                >
                  <ProductImage
                    src={p.imageUrl}
                    alt={p.name}
                    category={p.category}
                    className="w-full h-36"
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-mono text-slate-500">
                        {p.id} · {p.category}
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900 mt-1">{p.name}</h3>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <StatusBadge status={wState} />
                      <span className="text-slate-500 tabular-nums">
                        Ends {formatDate(p.warrantyEndDate)}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Service Activity */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900">Recent Service Activities</h2>
          </div>
          <Link to="/service-history" className="text-xs font-medium text-indigo-600 hover:underline">
            Full timeline
          </Link>
        </div>
        {myServices.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No service events recorded for your products yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {myServices.map((s) => (
              <div key={s.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">{s.issueSummary}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {s.productName} · {s.serviceCenterName} · {formatDate(s.serviceDate)}
                  </p>
                </div>
                <StatusBadge status={s.status} />
              </div>
            ))}
          </div>
        )}
      </div>

      <QRScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} />
    </div>
  );
}
