import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/UIControls';
import { QRCodePanel } from '../../components/qr/QRCodePanel';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export function QRCodeDetailsPage() {
  const { productId } = useParams();
  const { products } = useData();
  const product = products.find((p) => p.id === productId);

  if (!product) {
    return (
      <div role="status" className="bg-white border border-slate-200 rounded-xl p-10 text-center">
        <p className="text-sm font-semibold text-slate-900">Product not found</p>
        <Link
          to="/products"
          className="mt-4 h-9 px-4 inline-flex items-center text-xs font-semibold text-white bg-slate-900 rounded-lg"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        to={`/products/${encodeURIComponent(product.id)}`}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Product Details
      </Link>

      <PageHeader
        title="QR Code Identity Label"
        subtitle={`Download or print the permanent ProductPass verification label for ${product.name}.`}
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-7">
          <QRCodePanel product={product} size={220} />
        </div>
        <div className="md:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Label Specifications</h2>
          <dl className="space-y-3 text-xs">
            <div className="flex justify-between gap-2 pb-2 border-b border-slate-100">
              <dt className="text-slate-500">Product ID</dt>
              <dd className="font-mono font-semibold text-slate-900">{product.id}</dd>
            </div>
            <div className="flex justify-between gap-2 pb-2 border-b border-slate-100">
              <dt className="text-slate-500">Serial Number</dt>
              <dd className="font-mono text-slate-900">{product.serialNumber}</dd>
            </div>
            <div className="flex justify-between gap-2 pb-2 border-b border-slate-100">
              <dt className="text-slate-500">Brand</dt>
              <dd className="text-slate-900">{product.brand}</dd>
            </div>
            <div className="flex justify-between gap-2 pb-2 border-b border-slate-100">
              <dt className="text-slate-500">Registered</dt>
              <dd className="text-slate-900 tabular-nums">{formatDate(product.registeredDate)}</dd>
            </div>
            <div className="flex justify-between gap-2 pb-2 border-b border-slate-100">
              <dt className="text-slate-500">Warranty Ends</dt>
              <dd className="text-slate-900 tabular-nums">{formatDate(product.warrantyEndDate)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Status</dt>
              <dd>
                <StatusBadge status={product.registrationStatus} />
              </dd>
            </div>
          </dl>
          <p className="text-[11px] text-slate-500 leading-relaxed pt-2">
            Scanning this QR code opens the public ProductPass verification route with masked
            serial protection and zero exposure of private owner details.
          </p>
        </div>
      </div>
    </div>
  );
}
