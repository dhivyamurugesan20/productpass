import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wrench, Clock, CheckCircle2, XCircle, Search, PlusCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/UIControls';
import { StatCard } from '../../components/dashboard/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function ServiceDashboard() {
  const { user } = useAuth();
  const { serviceRecords, products } = useData();
  const navigate = useNavigate();

  const [lookup, setLookup] = useState('');
  const [notFoundMsg, setNotFoundMsg] = useState<string | null>(null);

  const pendingCount = serviceRecords.filter((s) => s.status === 'Pending').length;
  const inProgressCount = serviceRecords.filter((s) => s.status === 'In Progress').length;
  const completedCount = serviceRecords.filter((s) => s.status === 'Completed').length;
  const rejectedCount = serviceRecords.filter((s) => s.status === 'Rejected').length;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setNotFoundMsg(null);
    const q = lookup.trim().toLowerCase();
    if (!q) return;
    const match = products.find(
      (p) => p.id.toLowerCase() === q || p.serialNumber.toLowerCase() === q
    );
    if (match) {
      navigate(`/products/${match.id}`);
    } else {
      setNotFoundMsg(`No registered product found matching "${lookup}".`);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Center Operations"
        subtitle={`${user?.organization || user?.name} · Diagnostics intake, repair tracking, and parts records.`}
        actions={
          <Link
            to="/service/manage"
            className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Log Service Record
          </Link>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Pending Tickets"
          value={pendingCount}
          hint="Awaiting bench intake"
          icon={Clock}
          to="/service/manage"
        />
        <StatCard
          label="In Progress"
          value={inProgressCount}
          hint="Active repairs"
          icon={Wrench}
          to="/service/manage"
        />
        <StatCard
          label="Completed"
          value={completedCount}
          hint="Closed records"
          icon={CheckCircle2}
          to="/service-history"
        />
        <StatCard
          label="Rejected Claims"
          value={rejectedCount}
          hint="Out-of-scope warranty"
          icon={XCircle}
          to="/service/manage"
        />
      </div>

      {/* Fast Serial Lookup */}
      <div className="surface-card rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-slate-900">Quick Product Identity Lookup</h2>
        <p className="text-xs text-slate-500 mt-0.5 mb-3">
          Enter a serial number or ProductPass ID to inspect warranty eligibility and repair history.
        </p>
        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              placeholder="e.g. NCBP4X910284 or PP-2026-1001"
              aria-label="Product ID or serial number"
              className="w-full h-9 pl-9 pr-3 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="h-9 px-4 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 cursor-pointer whitespace-nowrap"
          >
            Inspect Product
          </button>
        </form>
        {notFoundMsg && (
          <p role="alert" className="text-xs text-rose-600 mt-2">
            {notFoundMsg}
          </p>
        )}
      </div>

      {/* Active Tickets */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Assigned Service Records</h2>
          <Link to="/service/manage" className="text-xs font-medium text-indigo-600 hover:underline">
            Manage queue
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500 bg-slate-50/70">
                <th className="px-5 py-2.5">Ticket / Issue</th>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-4 py-2.5">Technician</th>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5 text-right">Cost</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {serviceRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    No service records assigned yet.
                  </td>
                </tr>
              ) : (
              serviceRecords.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3">
                    <div className="font-semibold text-slate-900">{s.issueSummary}</div>
                    <div className="text-[11px] font-mono text-slate-500">{s.id}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/products/${s.productId}`}
                      className="font-medium text-slate-800 hover:text-indigo-600"
                    >
                      {s.productName}
                    </Link>
                    <div className="text-[11px] font-mono text-slate-400">{s.serialNumber}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{s.technicianName}</td>
                  <td className="px-4 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                    {formatDate(s.serviceDate)}
                  </td>
                  <td className="px-4 py-3 text-slate-900 font-medium tabular-nums text-right whitespace-nowrap">
                    {formatCurrency(s.serviceCost)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
