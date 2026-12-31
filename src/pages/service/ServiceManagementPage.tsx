import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Wrench } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader, SearchBar, EmptyState } from '../../components/common/UIControls';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { formatCurrency, formatDate } from '../../utils/formatters';
import type { ServiceRecord, ServiceStatus } from '../../types';

const STATUS_LIST: ServiceStatus[] = ['Pending', 'In Progress', 'Completed', 'Rejected'];

export function ServiceManagementPage() {
  const { user } = useAuth();
  const { products, serviceRecords, addServiceRecord, updateServiceRecord } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ServiceStatus>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceRecord | null>(null);

  // Create form state
  const [productId, setProductId] = useState(products[0]?.id || '');
  const [technicianName, setTechnicianName] = useState(user?.name || '');
  const [issueSummary, setIssueSummary] = useState('');
  const [description, setDescription] = useState('');
  const [serviceDate, setServiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<ServiceStatus>('Pending');
  const [replacementParts, setReplacementParts] = useState('');
  const [serviceCost, setServiceCost] = useState(0);

  // Edit form state
  const [editStatus, setEditStatus] = useState<ServiceStatus>('Pending');
  const [editDesc, setEditDesc] = useState('');
  const [editParts, setEditParts] = useState('');
  const [editCost, setEditCost] = useState(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return serviceRecords.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.productName.toLowerCase().includes(q) ||
        s.productId.toLowerCase().includes(q) ||
        s.serialNumber.toLowerCase().includes(q) ||
        s.issueSummary.toLowerCase().includes(q) ||
        s.technicianName.toLowerCase().includes(q)
      );
    });
  }, [serviceRecords, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !issueSummary.trim()) return;
    const created = addServiceRecord({
      productId,
      technicianName: technicianName || user?.name || 'Assigned Technician',
      issueSummary,
      description: description || issueSummary,
      serviceDate,
      status,
      replacementParts,
      serviceCost: Math.max(0, Number(serviceCost) || 0),
    });
    if (created) {
      showToast('Service record created', `${created.id} added to ${created.productName}.`, 'success');
      setCreateOpen(false);
      setIssueSummary('');
      setDescription('');
      setReplacementParts('');
      setServiceCost(0);
    }
  };

  const openEdit = (rec: ServiceRecord) => {
    setEditing(rec);
    setEditStatus(rec.status);
    setEditDesc(rec.description);
    setEditParts(rec.replacementParts);
    setEditCost(rec.serviceCost);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateServiceRecord(editing.id, {
      status: editStatus,
      description: editDesc,
      replacementParts: editParts,
      serviceCost: Math.max(0, Number(editCost) || 0),
    });
    showToast('Service record updated', `${editing.id} set to ${editStatus}.`, 'success');
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Management"
        subtitle="Log diagnostics, assign replacement parts, update repair statuses, and track service costs."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            New Service Record
          </button>
        }
      />

      <div className="surface-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search serial, product ID, issue, or technician..."
          className="sm:max-w-sm w-full"
        />
        <div className="flex flex-wrap gap-1.5">
          {(['all', ...STATUS_LIST] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h-9 px-3 text-xs font-medium rounded-lg border cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {st === 'all' ? 'All Statuses' : st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No service tickets match"
          description="Create a new repair record or adjust your search and status filters."
        />
      ) : (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500 bg-slate-50/70">
                  <th className="px-5 py-2.5">Ticket / Issue</th>
                  <th className="px-4 py-2.5">Product & Serial</th>
                  <th className="px-4 py-2.5">Parts</th>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5 text-right">Cost</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 min-w-[200px]">
                      <div className="font-semibold text-slate-900">{rec.issueSummary}</div>
                      <div className="text-[11px] text-slate-500">
                        {rec.id} · {rec.technicianName}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Link
                        to={`/products/${rec.productId}`}
                        className="font-medium text-slate-800 hover:text-indigo-600"
                      >
                        {rec.productName}
                      </Link>
                      <div className="text-[11px] font-mono text-slate-400">{rec.serialNumber}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-[180px] truncate">
                      {rec.replacementParts}
                    </td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDate(rec.serviceDate)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 tabular-nums text-right whitespace-nowrap">
                      {formatCurrency(rec.serviceCost)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={rec.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEdit(rec)}
                        className="h-8 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add New Service Record"
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Product</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.serialNumber}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Technician</label>
              <input
                type="text"
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Service Date</label>
              <input
                type="date"
                value={serviceDate}
                onChange={(e) => setServiceDate(e.target.value)}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Issue Summary</label>
            <input
              type="text"
              value={issueSummary}
              onChange={(e) => setIssueSummary(e.target.value)}
              placeholder="e.g. Display hinge calibration"
              className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Repair Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Diagnostic findings and repair steps..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ServiceStatus)}
                className="w-full h-9 px-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Cost (USD)</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={serviceCost}
                onChange={(e) => setServiceCost(Number(e.target.value))}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Parts Replaced</label>
              <input
                type="text"
                value={replacementParts}
                onChange={(e) => setReplacementParts(e.target.value)}
                placeholder="Optional"
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="h-9 px-4 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Save Service Record
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Update Ticket ${editing?.id || ''}`}
        description={editing ? `${editing.productName} · ${editing.issueSummary}` : undefined}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Repair Status
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as ServiceStatus)}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Service Cost (USD)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={editCost}
                onChange={(e) => setEditCost(Number(e.target.value))}
                className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Replacement Parts
            </label>
            <input
              type="text"
              value={editParts}
              onChange={(e) => setEditParts(e.target.value)}
              className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Repair Description / Resolution Notes
            </label>
            <textarea
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-9 px-4 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 cursor-pointer"
            >
              Update Record
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
