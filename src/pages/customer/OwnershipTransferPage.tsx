import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowLeftRight, Check, X, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader, EmptyState } from '../../components/common/UIControls';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDateTime } from '../../utils/formatters';

export function OwnershipTransferPage() {
  const { user, users } = useAuth();
  const { products, transfers, initiateTransfer, respondToTransfer, cancelTransfer } = useData();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const ownedProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.currentOwnerId === user?.id ||
          (user?.email && p.currentOwnerEmail?.toLowerCase() === user.email.toLowerCase()) ||
          user?.role === 'admin'
      ),
    [products, user]
  );

  const [selectedProductId, setSelectedProductId] = useState(
    searchParams.get('product') || ownedProducts[0]?.id || ''
  );
  const [toEmail, setToEmail] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');

  const [pendingAction, setPendingAction] = useState<{
    id: string;
    decision: 'Accepted' | 'Rejected';
    productName: string;
  } | null>(null);

  useEffect(() => {
    const preselect = searchParams.get('product');
    if (preselect && ownedProducts.some((p) => p.id === preselect)) {
      setSelectedProductId(preselect);
    } else if (!selectedProductId && ownedProducts[0]) {
      setSelectedProductId(ownedProducts[0].id);
    }
  }, [searchParams, ownedProducts, selectedProductId]);

  const sampleRecipients = users
    .filter((u) => u.role === 'customer' && u.email.toLowerCase() !== user?.email.toLowerCase())
    .slice(0, 3);

  const visibleTransfers = useMemo(() => {
    return transfers.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (user?.role === 'admin' || user?.role === 'manufacturer') return true;
      return (
        t.fromOwnerEmail.toLowerCase() === user?.email.toLowerCase() ||
        t.toOwnerEmail.toLowerCase() === user?.email.toLowerCase()
      );
    });
  }, [transfers, user, statusFilter]);

  const incomingPending = visibleTransfers.filter(
    (t) =>
      t.status === 'Pending' &&
      (t.toOwnerEmail.toLowerCase() === user?.email.toLowerCase() || user?.role === 'admin')
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedProductId) {
      setError('Select a product to transfer.');
      return;
    }
    const res = initiateTransfer(selectedProductId, toEmail, note);
    if (!res.ok) {
      setError(res.error || 'Could not initiate transfer.');
      return;
    }
    setToEmail('');
    setNote('');
    showToast('Transfer request sent', 'The recipient will see an incoming request.', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ownership Transfer"
        subtitle="Transfer verified product identities to another registered ProductPass owner while preserving full chain-of-custody history."
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Initiate Transfer Form */}
        <div className="xl:col-span-5 surface-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Send className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">Initiate Ownership Transfer</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="transfer-product"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Select Product
              </label>
              <select
                id="transfer-product"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {ownedProducts.length === 0 && <option value="">No transferable products</option>}
                {ownedProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="transfer-recipient-email"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                New Owner Registered Email
              </label>
              <input
                id="transfer-recipient-email"
                type="email"
                required
                value={toEmail}
                onChange={(e) => setToEmail(e.target.value)}
                placeholder="recipient@example.com"
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              {sampleRecipients.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] text-slate-500">
                  <span>Registered emails:</span>
                  {sampleRecipients.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setToEmail(r.email)}
                      className="text-indigo-600 hover:underline cursor-pointer"
                    >
                      {r.email}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="transfer-note"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Transfer Note (optional)
              </label>
              <textarea
                id="transfer-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Sold with original box and warranty card"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={ownedProducts.length === 0}
              className="w-full h-10 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              Send Transfer Request
            </button>
          </form>
        </div>

        {/* Requests & History */}
        <div className="xl:col-span-7 space-y-5">
          {incomingPending.length > 0 && (
            <div className="bg-white border border-indigo-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 bg-indigo-50/70 border-b border-indigo-200">
                <h2 className="text-sm font-semibold text-indigo-950">
                  Incoming Pending Requests ({incomingPending.length})
                </h2>
              </div>
              <div className="divide-y divide-slate-100">
                {incomingPending.map((t) => (
                  <div
                    key={t.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/products/${t.productId}`}
                        className="text-sm font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {t.productName}
                      </Link>
                      <p className="text-xs text-slate-600 mt-0.5">
                        From <span className="font-medium">{t.fromOwnerName}</span> (
                        {t.fromOwnerEmail})
                      </p>
                      {t.note && <p className="text-xs text-slate-500 mt-1 italic">“{t.note}”</p>}
                      <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
                        Requested {formatDateTime(t.requestedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            id: t.id,
                            decision: 'Accepted',
                            productName: t.productName,
                          })
                        }
                        className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            id: t.id,
                            decision: 'Rejected',
                            productName: t.productName,
                          })
                        }
                        className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 bg-white border border-rose-200 rounded-lg hover:bg-rose-50 cursor-pointer whitespace-nowrap"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-slate-900">Transfer History</h2>
              <div className="flex flex-wrap gap-1.5">
                {['all', 'Pending', 'Accepted', 'Rejected', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                      statusFilter === st
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st === 'all' ? 'All' : st}
                  </button>
                ))}
              </div>
            </div>

            {visibleTransfers.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={ArrowLeftRight}
                  title="No transfers found"
                  description="Ownership transfer requests matching your filter will appear here."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500 bg-slate-50/70">
                      <th className="px-5 py-2.5">Product</th>
                      <th className="px-4 py-2.5">From → To</th>
                      <th className="px-4 py-2.5">Requested</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-5 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {visibleTransfers.map((t) => {
                      const canCancel =
                        t.status === 'Pending' &&
                        t.fromOwnerEmail.toLowerCase() === user?.email.toLowerCase();
                      return (
                        <tr key={t.id} className="hover:bg-slate-50/80">
                          <td className="px-5 py-3">
                            <Link
                              to={`/products/${t.productId}`}
                              className="font-semibold text-slate-900 hover:text-indigo-600"
                            >
                              {t.productName}
                            </Link>
                            <div className="text-[11px] font-mono text-slate-400">
                              {t.productId}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            <div className="font-medium text-slate-800">{t.fromOwnerName}</div>
                            <div className="text-[11px] text-slate-500">→ {t.toOwnerName}</div>
                          </td>
                          <td className="px-4 py-3 text-slate-500 tabular-nums whitespace-nowrap">
                            {formatDateTime(t.requestedAt)}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={t.status} />
                          </td>
                          <td className="px-5 py-3 text-right">
                            {canCancel ? (
                              <button
                                type="button"
                                onClick={() => {
                                  cancelTransfer(t.id);
                                  showToast('Transfer cancelled', t.productName, 'info');
                                }}
                                className="text-xs font-medium text-rose-600 hover:underline cursor-pointer"
                              >
                                Cancel
                              </button>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={() => {
          if (!pendingAction) return;
          const res = respondToTransfer(pendingAction.id, pendingAction.decision);
          if (res.ok) {
            showToast(
              pendingAction.decision === 'Accepted' ? 'Ownership updated' : 'Transfer rejected',
              `${pendingAction.productName} transfer ${pendingAction.decision.toLowerCase()}.`,
              pendingAction.decision === 'Accepted' ? 'success' : 'info'
            );
          } else {
            showToast('Update failed', res.error, 'error');
          }
        }}
        title={
          pendingAction?.decision === 'Accepted'
            ? 'Accept ownership transfer?'
            : 'Reject ownership transfer?'
        }
        message={
          pendingAction?.decision === 'Accepted'
            ? `Ownership of ${pendingAction.productName} will move to the recipient immediately while preserving prior ownership history.`
            : `The sender will be notified that you declined ownership of ${pendingAction?.productName}.`
        }
        confirmLabel={pendingAction?.decision === 'Accepted' ? 'Accept Ownership' : 'Reject'}
        destructive={pendingAction?.decision === 'Rejected'}
      />
    </div>
  );
}
