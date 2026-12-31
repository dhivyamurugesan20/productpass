import React from 'react';
import { Link } from 'react-router-dom';
import { Package, QrCode, ShieldCheck, ScanLine, PlusCircle, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/UIControls';
import { StatCard } from '../../components/dashboard/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { MonthlyBarChart, WarrantyBreakdownChart } from '../../components/charts/AnalyticsCharts';
import { formatDate } from '../../utils/formatters';
import { getWarrantyState } from '../../utils/warranty';

export function ManufacturerDashboard() {
  const { user } = useAuth();
  const { products } = useData();

  const myProducts = products.filter(
    (p) =>
      p.manufacturerId === user?.id ||
      (user?.organization && p.manufacturerName.toLowerCase() === user.organization.toLowerCase())
  );
  const scopeProducts = myProducts.length > 0 ? myProducts : products.slice(0, 6);

  const totalScans = scopeProducts.reduce((sum, p) => sum + p.verificationCount, 0);
  const activeWarranties = scopeProducts.filter(
    (p) => getWarrantyState(p.warrantyEndDate) === 'Active'
  ).length;
  const flaggedCount = scopeProducts.filter((p) => p.registrationStatus === 'Flagged').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manufacturer Console"
        subtitle={`${user?.organization || user?.name} · Product registration, QR issuance, and verification telemetry.`}
        actions={
          <Link
            to="/products/register"
            className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Register New Product
          </Link>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Registered Products"
          value={scopeProducts.length}
          hint="Issued digital identities"
          icon={Package}
          to="/products"
        />
        <StatCard
          label="QR Verifications"
          value={totalScans}
          hint="Cumulative authenticity checks"
          icon={ScanLine}
        />
        <StatCard
          label="Active Warranties"
          value={activeWarranties}
          hint="Currently within coverage"
          icon={ShieldCheck}
          to="/warranties"
        />
        <StatCard
          label="Flagged Identities"
          value={flaggedCount}
          hint="Requires review"
          icon={AlertTriangle}
          to="/products"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 surface-card rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-1">
            Registration & Verification Activity
          </h2>
          <p className="text-xs text-slate-500 mb-4">Monthly unit issuance vs customer scans</p>
          <MonthlyBarChart products={scopeProducts} />
        </div>

        <div className="xl:col-span-4 surface-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 mb-1">Warranty Coverage Health</h2>
            <p className="text-xs text-slate-500 mb-5">Across registered catalog units</p>
            <WarrantyBreakdownChart products={scopeProducts} />
          </div>
          <Link
            to="/warranties"
            className="mt-6 text-xs font-semibold text-indigo-600 hover:underline"
          >
            View warranty schedule →
          </Link>
        </div>
      </div>

      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Your Registered Hardware</h2>
          <Link to="/products" className="text-xs font-medium text-indigo-600 hover:underline">
            View full catalog
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500 bg-slate-50/70">
                <th className="px-5 py-2.5">Product</th>
                <th className="px-4 py-2.5">Model / Serial</th>
                <th className="px-4 py-2.5">Mfg Date</th>
                <th className="px-4 py-2.5">Scans</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-5 py-2.5 text-right">QR Code</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {scopeProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    No hardware products have been registered yet.
                  </td>
                </tr>
              ) : (
                scopeProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3">
                      <Link
                        to={`/products/${encodeURIComponent(p.id)}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {p.name}
                      </Link>
                      <div className="text-[11px] text-slate-500">{p.category}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600">
                      <div>{p.modelNumber}</div>
                      <div className="text-[11px] text-slate-400">{p.serialNumber}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDate(p.manufacturingDate)}
                    </td>
                    <td className="px-4 py-3 text-slate-700 tabular-nums">{p.verificationCount}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.registrationStatus} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        to={`/products/${encodeURIComponent(p.id)}/qr`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50/70 border border-indigo-200/70 rounded-md hover:bg-indigo-50 whitespace-nowrap"
                      >
                        <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                        QR Label
                      </Link>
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
