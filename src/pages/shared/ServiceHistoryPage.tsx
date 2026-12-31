import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrench, ShieldCheck, ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/UIControls';
import { formatCurrency, formatDate } from '../../utils/formatters';
import type { ActivityEvent } from '../../types';

export function ServiceHistoryPage() {
  const { user } = useAuth();
  const { products, serviceRecords, transfers } = useData();
  const [selectedProductId, setSelectedProductId] = useState('all');

  const scopedProducts = useMemo(() => {
    if (user?.role === 'customer') {
      const mine = products.filter(
        (p) =>
          p.currentOwnerId === user.id ||
          p.currentOwnerEmail?.toLowerCase() === user.email.toLowerCase()
      );
      return mine;
    }
    return products;
  }, [products, user]);

  const events = useMemo<ActivityEvent[]>(() => {
    const allowedIds = new Set(scopedProducts.map((p) => p.id));
    const list: ActivityEvent[] = [];

    serviceRecords.forEach((s) => {
      if (selectedProductId !== 'all' && s.productId !== selectedProductId) return;
      if (selectedProductId === 'all' && !allowedIds.has(s.productId)) return;
      list.push({
        id: `srv-${s.id}`,
        date: s.serviceDate,
        title: `${s.productName} — ${s.issueSummary} (${s.status})`,
        description: `${s.serviceCenterName} · ${s.description} · Parts: ${
          s.replacementParts
        } · Cost: ${formatCurrency(s.serviceCost)}`,
        category: 'service',
        productId: s.productId,
      });
    });

    transfers.forEach((t) => {
      if (selectedProductId !== 'all' && t.productId !== selectedProductId) return;
      if (selectedProductId === 'all' && !allowedIds.has(t.productId)) return;
      list.push({
        id: `trf-${t.id}`,
        date: t.respondedAt || t.requestedAt,
        title: `${t.productName} — Ownership transfer (${t.status})`,
        description: `${t.fromOwnerName} → ${t.toOwnerName}${t.note ? ` · ${t.note}` : ''}`,
        category: 'transfer',
        productId: t.productId,
      });
    });

    if (selectedProductId !== 'all') {
      const prod = products.find((p) => p.id === selectedProductId);
      if (prod) {
        list.push({
          id: `reg-${prod.id}`,
          date: prod.registeredDate,
          title: `${prod.name} — Product registered`,
          description: `Digital identity ${prod.id} issued by ${prod.manufacturerName}.`,
          category: 'registration',
          productId: prod.id,
        });
        list.push({
          id: `war-${prod.id}`,
          date: prod.warrantyStartDate,
          title: `${prod.name} — Warranty activated`,
          description: `${prod.warrantyDurationMonths}-month coverage ending ${formatDate(
            prod.warrantyEndDate
          )}.`,
          category: 'warranty',
          productId: prod.id,
        });
      }
    }

    return list.sort((a, b) => {
      const tb = new Date(b.date).getTime();
      const ta = new Date(a.date).getTime();
      return (Number.isNaN(tb) ? 0 : tb) - (Number.isNaN(ta) ? 0 : ta);
    });
  }, [scopedProducts, serviceRecords, transfers, products, selectedProductId]);

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Service & Lifecycle History"
        subtitle="Chronological vertical timeline of repairs, warranties, registrations, and ownership events."
      />

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <label htmlFor="history-product-filter" className="text-xs font-medium text-slate-600 shrink-0">Filter by Product:</label>
        <select
          id="history-product-filter"
          value={selectedProductId}
          onChange={(e) => setSelectedProductId(e.target.value)}
          className="h-9 px-3 text-sm bg-white border border-slate-200 rounded-lg max-w-md w-full"
        >
          <option value="all">All Visible Products</option>
          {scopedProducts.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.id})
            </option>
          ))}
        </select>
      </div>

      <div className="surface-card rounded-2xl p-6 sm:p-8">
        {events.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">
            No lifecycle events recorded for the current selection.
          </p>
        ) : (
          <ol className="relative border-l border-slate-200 ml-3 space-y-7">
            {events.map((ev) => {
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
                  <span className="absolute -left-[35px] top-0.5 w-6 h-6 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-700">
                    <Icon className="w-3 h-3" />
                  </span>
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <h3 className="text-sm font-semibold text-slate-900">{ev.title}</h3>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {formatDate(ev.date)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{ev.description}</p>
                  {ev.productId && (
                    <Link
                      to={`/products/${ev.productId}`}
                      className="inline-block mt-2 text-xs font-medium text-indigo-600 hover:underline"
                    >
                      Inspect {ev.productId} →
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
