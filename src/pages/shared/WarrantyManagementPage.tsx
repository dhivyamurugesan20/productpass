import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader, SearchBar } from '../../components/common/UIControls';
import { StatCard } from '../../components/dashboard/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { getDaysUntil, getWarrantyProgress, getWarrantyState } from '../../utils/warranty';
import type { WarrantyState } from '../../types';

export function WarrantyManagementPage() {
  const { user } = useAuth();
  const { products } = useData();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | WarrantyState>('all');

  const baseProducts = useMemo(() => {
    if (user?.role === 'customer') {
      return products.filter(
        (p) =>
          p.currentOwnerId === user.id ||
          p.currentOwnerEmail?.toLowerCase() === user.email.toLowerCase()
      );
    }
    return products;
  }, [products, user]);

  const activeCount = baseProducts.filter(
    (p) => getWarrantyState(p.warrantyEndDate) === 'Active'
  ).length;
  const expiringCount = baseProducts.filter(
    (p) => getWarrantyState(p.warrantyEndDate) === 'Expiring Soon'
  ).length;
  const expiredCount = baseProducts.filter(
    (p) => getWarrantyState(p.warrantyEndDate) === 'Expired'
  ).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return baseProducts
      .filter((p) => {
        const st = getWarrantyState(p.warrantyEndDate);
        if (filter !== 'all' && st !== filter) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.serialNumber.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => getDaysUntil(a.warrantyEndDate) - getDaysUntil(b.warrantyEndDate));
  }, [baseProducts, search, filter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warranty Management"
        subtitle="Track warranty start dates, expiration windows, and upcoming renewal alerts."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Active Warranties"
          value={activeCount}
          hint="More than 60 days remaining"
          icon={ShieldCheck}
        />
        <StatCard
          label="Expiring Soon"
          value={expiringCount}
          hint="Ending within 60 days"
          icon={AlertTriangle}
        />
        <StatCard
          label="Expired"
          value={expiredCount}
          hint="Coverage period ended"
          icon={XCircle}
        />
      </div>

      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchBar value={search} onChange={setSearch} className="sm:max-w-xs w-full" />
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'Active', 'Expiring Soon', 'Expired'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`h-9 px-3 text-xs font-medium rounded-lg border cursor-pointer whitespace-nowrap ${
                  filter === st
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st === 'all' ? 'All Warranties' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500 bg-slate-50/70">
                <th className="px-5 py-2.5">Product</th>
                <th className="px-4 py-2.5">Start Date</th>
                <th className="px-4 py-2.5">End Date</th>
                <th className="px-4 py-2.5">Progress</th>
                <th className="px-4 py-2.5">Remaining</th>
                <th className="px-5 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    No warranties match your current search or filter.
                  </td>
                </tr>
              ) : (
              filtered.map((p) => {
                const state = getWarrantyState(p.warrantyEndDate);
                const days = getDaysUntil(p.warrantyEndDate);
                const pct = getWarrantyProgress(p.warrantyStartDate, p.warrantyEndDate);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3">
                      <Link
                        to={`/products/${p.id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {p.name}
                      </Link>
                      <div className="text-[11px] font-mono text-slate-400">
                        {p.id} · {p.serialNumber}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDate(p.warrantyStartDate)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDate(p.warrantyEndDate)}
                    </td>
                    <td className="px-4 py-3 min-w-[140px]">
                      <div
                        role="progressbar"
                        aria-label={`Warranty elapsed for ${p.name}`}
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"
                      >
                        <div
                          className={`h-full rounded-full ${
                            state === 'Expired'
                              ? 'bg-rose-500'
                              : state === 'Expiring Soon'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700 tabular-nums whitespace-nowrap">
                      {days < 0 ? `${Math.abs(days)}d overdue` : `${days} days`}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={state} />
                    </td>
                  </tr>
                );
              })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
