import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, QrCode, Eye, Download, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader, SearchBar, EmptyState } from '../../components/common/UIControls';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ProductImage } from '../../components/common/ProductImage';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { getWarrantyState } from '../../utils/warranty';
import { formatDate } from '../../utils/formatters';
import { exportToCsv } from '../../utils/qrDownload';
import { Package } from 'lucide-react';

export function ProductListPage() {
  const { user } = useAuth();
  const { products, categories, deleteProduct } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [warrantyFilter, setWarrantyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const brands = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.brand))).sort();
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (brandFilter !== 'all' && p.brand !== brandFilter) return false;
      if (statusFilter !== 'all' && p.registrationStatus !== statusFilter) return false;
      if (warrantyFilter !== 'all' && getWarrantyState(p.warrantyEndDate) !== warrantyFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.serialNumber.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.modelNumber.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, brandFilter, warrantyFilter, statusFilter]);

  const canCreate = user?.role === 'admin' || user?.role === 'manufacturer';

  const handleExport = () => {
    exportToCsv(
      'productpass-products',
      ['Product ID', 'Name', 'Brand', 'Category', 'Serial', 'Status', 'Warranty State', 'Owner'],
      filtered.map((p) => [
        p.id,
        p.name,
        p.brand,
        p.category,
        p.serialNumber,
        p.registrationStatus,
        getWarrantyState(p.warrantyEndDate),
        p.currentOwnerName || 'Unassigned',
      ])
    );
    showToast('Export complete', `Downloaded ${filtered.length} product rows.`, 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={user?.role === 'service' ? 'Product Lookup Registry' : 'Product Registry'}
        subtitle={`${filtered.length} of ${products.length} products shown`}
        actions={
          <>
            <button
              type="button"
              onClick={handleExport}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            {canCreate && (
              <Link
                to="/products/register"
                className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Register Product
              </Link>
            )}
          </>
        }
      />

      {/* Filter Bar */}
      <div className="surface-card rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-4">
          <SearchBar value={search} onChange={setSearch} />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="md:col-span-2 h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-700"
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className="md:col-span-2 h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-700"
          aria-label="Filter by brand"
        >
          <option value="all">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <select
          value={warrantyFilter}
          onChange={(e) => setWarrantyFilter(e.target.value)}
          className="md:col-span-2 h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-700"
          aria-label="Filter by warranty status"
        >
          <option value="all">All Warranties</option>
          <option value="Active">Active</option>
          <option value="Expiring Soon">Expiring Soon</option>
          <option value="Expired">Expired</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="md:col-span-2 h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-700"
          aria-label="Filter by registration status"
        >
          <option value="all">All Statuses</option>
          <option value="Verified">Verified</option>
          <option value="Pending">Pending</option>
          <option value="Flagged">Flagged</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products match these filters"
          description="Try clearing your search query or adjusting the category, brand, or warranty filters."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
                setBrandFilter('all');
                setWarrantyFilter('all');
                setStatusFilter('all');
              }}
              className="h-9 px-4 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500 bg-slate-50/70">
                  <th className="px-5 py-2.5">Product</th>
                  <th className="px-4 py-2.5">ID / Serial</th>
                  <th className="px-4 py-2.5">Owner</th>
                  <th className="px-4 py-2.5">Warranty</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((p) => {
                  const wState = getWarrantyState(p.warrantyEndDate);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3 min-w-[210px]">
                          <ProductImage
                            src={p.imageUrl}
                            alt={p.name}
                            category={p.category}
                            className="w-11 h-9 rounded-md shrink-0"
                          />
                          <div className="min-w-0">
                            <Link
                              to={`/products/${p.id}`}
                              className="font-semibold text-slate-900 hover:text-indigo-600 block truncate"
                            >
                              {p.name}
                            </Link>
                            <div className="text-[11px] text-slate-500 truncate">
                              {p.brand} · {p.category}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono whitespace-nowrap">
                        <div className="text-slate-800">{p.id}</div>
                        <div className="text-[11px] text-slate-400">{p.serialNumber}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-slate-800 font-medium">
                          {p.currentOwnerName || 'Unassigned'}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Reg. {formatDate(p.registeredDate)}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge status={wState} />
                        <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                          Ends {formatDate(p.warrantyEndDate)}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={p.registrationStatus} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/products/${p.id}`}
                            className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100"
                            title="View Details"
                            aria-label={`View details for ${p.name}`}
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                          <Link
                            to={`/products/${p.id}/qr`}
                            className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-indigo-600 hover:bg-indigo-50"
                            title="QR Label"
                            aria-label={`Open QR label for ${p.name}`}
                          >
                            <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                          {user?.role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => setDeleteTargetId(p.id)}
                              className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Delete Product"
                              aria-label={`Delete ${p.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) {
            deleteProduct(deleteTargetId);
            showToast('Product removed', `${deleteTargetId} deleted from registry.`, 'info');
          }
        }}
        title="Delete product record?"
        message="This will remove the product identity, linked service records, and ownership transfer requests from LocalStorage."
        confirmLabel="Delete Product"
        destructive
      />
    </div>
  );
}
