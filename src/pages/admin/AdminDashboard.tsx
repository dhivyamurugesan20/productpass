import React from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Building2,
  Users,
  Wrench,
  ShieldCheck,
  ArrowLeftRight,
  PlusCircle,
  Download,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/UIControls';
import { StatCard } from '../../components/dashboard/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  RegistrationTrendChart,
  CategoryDistributionChart,
  MonthlyBarChart,
} from '../../components/charts/AnalyticsCharts';
import { formatDate, formatRelativeTime } from '../../utils/formatters';
import { getWarrantyState } from '../../utils/warranty';
import { exportToCsv } from '../../utils/qrDownload';

export function AdminDashboard() {
  const { users } = useAuth();
  const { products, transfers, notifications, serviceRecords } = useData();
  const { showToast } = useToast();

  const totalManufacturers = users.filter((u) => u.role === 'manufacturer').length;
  const totalCustomers = users.filter((u) => u.role === 'customer').length;
  const totalServiceCenters = users.filter((u) => u.role === 'service').length;
  const activeWarranties = products.filter(
    (p) => getWarrantyState(p.warrantyEndDate) !== 'Expired'
  ).length;
  const pendingTransfers = transfers.filter((t) => t.status === 'Pending');
  const activeServiceTickets = serviceRecords.filter(
    (s) => s.status === 'Pending' || s.status === 'In Progress'
  );
  const flaggedProducts = products.filter((p) => p.registrationStatus === 'Flagged');

  const handleExport = () => {
    exportToCsv(
      'productpass-registry',
      ['ID', 'Name', 'Brand', 'Category', 'Serial Number', 'Status', 'Warranty End', 'Owner'],
      products.map((p) => [
        p.id,
        p.name,
        p.brand,
        p.category,
        p.serialNumber,
        p.registrationStatus,
        p.warrantyEndDate,
        p.currentOwnerName || 'Unassigned',
      ])
    );
    showToast('Registry exported', 'Downloaded productpass-registry.csv.', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administrator Overview"
        subtitle="Global platform metrics, product registry analytics, and pending governance requests."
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
            <Link
              to="/products/register"
              className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Register Product
            </Link>
          </>
        }
      />

      {/* 6 KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Registered Products"
          value={products.length}
          hint={`${flaggedProducts.length} flagged`}
          icon={Package}
          to="/products"
        />
        <StatCard
          label="Manufacturers"
          value={totalManufacturers}
          hint="Verified brands"
          icon={Building2}
          to="/admin/users"
        />
        <StatCard
          label="Customers"
          value={totalCustomers}
          hint="Registered owners"
          icon={Users}
          to="/admin/users"
        />
        <StatCard
          label="Service Centers"
          value={totalServiceCenters}
          hint="Authorized labs"
          icon={Wrench}
          to="/admin/users"
        />
        <StatCard
          label="Active Warranties"
          value={activeWarranties}
          hint="Monitored coverage"
          icon={ShieldCheck}
          to="/warranties"
        />
        <StatCard
          label="Pending Transfers"
          value={pendingTransfers.length}
          hint="Awaiting decision"
          icon={ArrowLeftRight}
          to="/transfers"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Product Registration Analytics
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Cumulative monthly intake across 2026</p>
            </div>
          </div>
          <RegistrationTrendChart products={products} />
        </div>

        <div className="xl:col-span-5 surface-card rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Product Category Distribution</h2>
            <p className="text-xs text-slate-500 mt-0.5">Active units grouped by category</p>
          </div>
          <CategoryDistributionChart products={products} />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 surface-card rounded-2xl p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Monthly Registrations vs QR Scans
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Six-month activity snapshot</p>
          </div>
          <MonthlyBarChart products={products} />
        </div>

        <div className="xl:col-span-5 surface-card rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Recent Activities</h2>
            <Link to="/notifications" className="text-xs font-medium text-indigo-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-slate-100 flex-1">
            {notifications.slice(0, 5).map((n) => (
              <div key={n.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                    {formatRelativeTime(n.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 surface-card rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recently Registered Products</h2>
            <Link to="/products" className="text-xs font-medium text-indigo-600 hover:underline">
              Manage all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500 bg-slate-50/70">
                  <th className="px-5 py-2.5">Product</th>
                  <th className="px-4 py-2.5">Serial</th>
                  <th className="px-4 py-2.5">Registered</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {products.slice(0, 6).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3">
                      <Link
                        to={`/products/${p.id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {p.name}
                      </Link>
                      <div className="text-[11px] text-slate-500">
                        {p.brand} · {p.category}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap">
                      {p.serialNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDate(p.registeredDate)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.registrationStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5 surface-card rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Pending Requests</h2>
            <Link to="/transfers" className="text-xs font-medium text-indigo-600 hover:underline">
              Review all
            </Link>
          </div>
          <div className="divide-y divide-slate-100 px-5">
            {pendingTransfers.length === 0 && activeServiceTickets.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                No pending transfer requests or active service tickets.
              </p>
            ) : (
              <>
                {pendingTransfers.map((t) => (
                  <div key={t.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{t.productName}</p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {t.fromOwnerName} → {t.toOwnerName}
                      </p>
                    </div>
                    <StatusBadge status={t.status} />
                  </div>
                ))}
                {activeServiceTickets.map((s) => (
                  <div key={s.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {s.issueSummary}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {s.productName} · {s.serviceCenterName}
                      </p>
                    </div>
                    <StatusBadge status={s.status} />
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
