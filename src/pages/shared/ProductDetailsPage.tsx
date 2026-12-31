import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  ShieldCheck,
  Wrench,
  ArrowLeftRight,
  CheckCircle2,
  Package,
  QrCode,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ProductImage } from '../../components/common/ProductImage';
import { QRCodePanel } from '../../components/qr/QRCodePanel';
import { Modal } from '../../components/common/Modal';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { getDaysUntil, getWarrantyProgress, getWarrantyState } from '../../utils/warranty';
import type { ActivityEvent, RegistrationStatus } from '../../types';

export function ProductDetailsPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { products, serviceRecords, transfers, updateProduct, updateProductStatus } = useData();
  const { showToast } = useToast();

  const product = products.find((p) => p.id === productId);
  const [editOpen, setEditOpen] = useState(false);

  const [editName, setEditName] = useState(product?.name || '');
  const [editModel, setEditModel] = useState(product?.modelNumber || '');
  const [editDesc, setEditDesc] = useState(product?.description || '');
  const [editWarrantyMonths, setEditWarrantyMonths] = useState(
    product?.warrantyDurationMonths || 24
  );

  const openEditModal = () => {
    if (!product) return;
    setEditName(product.name);
    setEditModel(product.modelNumber);
    setEditDesc(product.description);
    setEditWarrantyMonths(product.warrantyDurationMonths);
    setEditOpen(true);
  };

  const timelineEvents = useMemo<ActivityEvent[]>(() => {
    if (!product) return [];
    const events: ActivityEvent[] = [
      {
        id: `reg-${product.id}`,
        date: product.registeredDate,
        title: 'Product registered in ProductPass',
        description: `Issued digital identity ${product.id} by ${product.manufacturerName}.`,
        category: 'registration',
      },
      {
        id: `war-${product.id}`,
        date: product.warrantyStartDate,
        title: 'Warranty coverage activated',
        description: `${product.warrantyDurationMonths}-month coverage ending ${formatDate(
          product.warrantyEndDate
        )}.`,
        category: 'warranty',
      },
    ];

    product.ownershipHistory.forEach((h, i) => {
      events.push({
        id: `own-${i}`,
        date: h.acquiredDate,
        title: i === 0 ? 'Initial owner registered' : 'Ownership transferred',
        description: `Assigned to ${h.ownerName}${h.note ? ` · ${h.note}` : ''}`,
        category: 'transfer',
      });
    });

    serviceRecords
      .filter((s) => s.productId === product.id)
      .forEach((s) => {
        events.push({
          id: s.id,
          date: s.serviceDate,
          title: `Service: ${s.issueSummary} (${s.status})`,
          description: `${s.serviceCenterName} · ${s.description} · Cost: ${formatCurrency(
            s.serviceCost
          )}`,
          category: 'service',
        });
      });

    return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [product, serviceRecords]);

  if (!product) {
    return (
      <div className="surface-card rounded-2xl p-10 text-center">
        <Package className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <h1 className="text-lg font-semibold text-slate-900">Product not found</h1>
        <p className="text-xs text-slate-500 mt-1">
          No product with ID <span className="font-mono">{productId}</span> exists in LocalStorage.
        </p>
        <Link
          to="/products"
          className="mt-5 h-9 px-4 inline-flex items-center text-xs font-semibold text-white bg-slate-900 rounded-lg"
        >
          Back to Product Registry
        </Link>
      </div>
    );
  }

  const wState = getWarrantyState(product.warrantyEndDate);
  const wDays = getDaysUntil(product.warrantyEndDate);
  const wProgress = getWarrantyProgress(product.warrantyStartDate, product.warrantyEndDate);
  const relatedServices = serviceRecords.filter((s) => s.productId === product.id);
  const relatedTransfers = transfers.filter((t) => t.productId === product.id);
  const canEdit = user?.role === 'admin' || user?.role === 'manufacturer';

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProduct(product.id, {
      name: editName.trim() || product.name,
      modelNumber: editModel.trim() || product.modelNumber,
      description: editDesc.trim() || product.description,
      warrantyDurationMonths: editWarrantyMonths,
    });
    setEditOpen(false);
    showToast('Product updated', 'Saved details to LocalStorage.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>

        <div className="flex items-center gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={openEditModal}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Product
            </button>
          )}
          <Link
            to={`/products/${product.id}/qr`}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            <QrCode className="w-3.5 h-3.5" />
            QR Label View
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Details Column */}
        <div className="xl:col-span-8 space-y-6">
          <div className="surface-card rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row gap-6">
              <ProductImage
                src={product.imageUrl}
                alt={product.name}
                category={product.category}
                className="w-full sm:w-52 h-40 rounded-xl shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <p className="text-xs text-slate-500">
                      {product.brand} · {product.category}
                    </p>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-0.5 font-display">
                      {product.name}
                    </h1>
                  </div>
                  <StatusBadge status={product.registrationStatus} size="md" />
                </div>

                <p className="text-sm text-slate-600 mt-3 leading-relaxed">{product.description}</p>

                {user?.role === 'admin' && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-medium text-slate-500">
                      Registration status:
                    </span>
                    {(['Verified', 'Pending', 'Flagged'] as RegistrationStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          updateProductStatus(product.id, st);
                          showToast('Status changed', `${product.id} marked as ${st}.`, 'info');
                        }}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md border cursor-pointer ${
                          product.registrationStatus === st
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <dl className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <dt className="text-slate-500">ProductPass ID</dt>
                <dd className="font-mono font-semibold text-slate-900 mt-0.5">{product.id}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Serial Number</dt>
                <dd className="font-mono font-semibold text-slate-900 mt-0.5">
                  {product.serialNumber}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Model Number</dt>
                <dd className="font-mono text-slate-900 mt-0.5">{product.modelNumber}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Manufacturer</dt>
                <dd className="font-medium text-slate-900 mt-0.5">{product.manufacturerName}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Manufacturing Date</dt>
                <dd className="text-slate-900 tabular-nums mt-0.5">
                  {formatDate(product.manufacturingDate)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Current Owner</dt>
                <dd className="font-medium text-slate-900 mt-0.5">
                  {product.currentOwnerName || 'Unassigned'}
                  {product.currentOwnerEmail && (
                    <span className="block text-[11px] font-normal text-slate-500">
                      {product.currentOwnerEmail}
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {/* Warranty Card */}
          <div className="surface-card rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <h2 className="text-sm font-semibold text-slate-900">Warranty Coverage</h2>
              </div>
              <StatusBadge status={wState} />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums mb-2">
              <span>Start: {formatDate(product.warrantyStartDate)}</span>
              <span>
                {wDays < 0
                  ? `Expired ${Math.abs(wDays)} days ago`
                  : `${wDays} days remaining`}
              </span>
              <span>End: {formatDate(product.warrantyEndDate)}</span>
            </div>
            <div
              role="progressbar"
              aria-label={`Warranty elapsed for ${product.name}`}
              aria-valuenow={wProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"
            >
              <div
                className={`h-full rounded-full ${
                  wState === 'Expired'
                    ? 'bg-rose-500'
                    : wState === 'Expiring Soon'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${wProgress}%` }}
              />
            </div>
          </div>

          {/* Lifecycle Vertical Timeline */}
          <div className="surface-card rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-5">
              Product Lifecycle & Service History
            </h2>

            <ol className="relative border-l border-slate-200 ml-3 space-y-6">
              {timelineEvents.map((ev) => {
                const Icon =
                  ev.category === 'service'
                    ? Wrench
                    : ev.category === 'transfer'
                    ? ArrowLeftRight
                    : ev.category === 'warranty'
                    ? ShieldCheck
                    : CheckCircle2;
                return (
                  <li key={ev.id} className="ml-6 relative">
                    <span className="absolute -left-[35px] top-0.5 w-6 h-6 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-600">
                      <Icon className="w-3 h-3" />
                    </span>
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <p className="text-xs font-semibold text-slate-900">{ev.title}</p>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {formatDate(ev.date)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{ev.description}</p>
                  </li>
                );
              })}
            </ol>

            {relatedServices.length === 0 && relatedTransfers.length === 0 && (
              <p className="text-xs text-slate-500 mt-4 pt-4 border-t border-slate-100">
                No repair tickets or transfer records have been logged for this unit yet.
              </p>
            )}
          </div>
        </div>

        {/* Right QR Panel */}
        <div className="xl:col-span-4 space-y-4 xl:sticky xl:top-24">
          <QRCodePanel product={product} />
          <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-600 flex items-center justify-between">
            <span>Public authenticity scans</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {product.verificationCount}
            </span>
          </div>
        </div>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Product Details">
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label htmlFor="edit-product-name" className="block text-xs font-medium text-slate-700 mb-1.5">Product Name</label>
            <input
              id="edit-product-name"
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-product-model" className="block text-xs font-medium text-slate-700 mb-1.5">Model Number</label>
              <input
                id="edit-product-model"
                type="text"
                value={editModel}
                onChange={(e) => setEditModel(e.target.value)}
                className="w-full h-9 px-3 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                required
              />
            </div>
            <div>
              <label htmlFor="edit-product-warranty" className="block text-xs font-medium text-slate-700 mb-1.5">
                Warranty (months)
              </label>
              <input
                id="edit-product-warranty"
                type="number"
                min={1}
                max={120}
                value={editWarrantyMonths}
                onChange={(e) => setEditWarrantyMonths(Number(e.target.value))}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label htmlFor="edit-product-description" className="block text-xs font-medium text-slate-700 mb-1.5">Description</label>
            <textarea
              id="edit-product-description"
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="h-9 px-4 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
