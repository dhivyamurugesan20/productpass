import React, { useMemo, useState } from 'react';
import { Plus, Trash2, UserX, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader, SearchBar } from '../../components/common/UIControls';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDate, getRoleLabel } from '../../utils/formatters';
import type { UserRole } from '../../types';

export function UserManagementPage() {
  const { users, user: activeUser, syncUsers } = useAuth();
  const { categories, products, addCategory, deleteCategory } = useData();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'users' | 'categories'>('users');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [search, setSearch] = useState('');

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [deleteCatId, setDeleteCatId] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.organization || '').toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, search]);

  const toggleUserStatus = (id: string) => {
    if (id === activeUser?.id) {
      showToast('Action blocked', 'You cannot suspend your own active admin account.', 'warning');
      return;
    }
    syncUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u
      )
    );
    showToast('Account status updated', 'Saved changes to LocalStorage.', 'success');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = catName.trim();
    if (!trimmed) return;
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      showToast('Duplicate category', `"${trimmed}" already exists.`, 'warning');
      return;
    }
    addCategory(trimmed, catDesc.trim() || 'Registered hardware category');
    setCatName('');
    setCatDesc('');
    setCatModalOpen(false);
    showToast('Category added', `${trimmed} is now available for product registration.`, 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Categories"
        subtitle="Manage customers, manufacturers, authorized service centers, and product categories."
        actions={
          tab === 'categories' && (
            <button
              type="button"
              onClick={() => setCatModalOpen(true)}
              className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Category
            </button>
          )
        }
      />

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
            tab === 'users'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Directory ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('categories')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
            tab === 'categories'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Product Categories ({categories.length})
        </button>
      </div>

      {tab === 'users' ? (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search name, email, or organization..."
              className="sm:max-w-xs w-full"
            />
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'admin', 'manufacturer', 'customer', 'service'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`h-9 px-3 text-xs font-medium rounded-lg border cursor-pointer whitespace-nowrap ${
                    roleFilter === r
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {r === 'all' ? 'All Roles' : getRoleLabel(r)}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500 bg-slate-50/70">
                  <th className="px-5 py-2.5">Account</th>
                  <th className="px-4 py-2.5">Role</th>
                  <th className="px-4 py-2.5">Location</th>
                  <th className="px-4 py-2.5">Joined</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-slate-900">{u.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {u.email}
                        {u.organization ? ` · ${u.organization}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-medium whitespace-nowrap">
                      {getRoleLabel(u.role)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {u.location || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.status === 'active' ? 'Active' : 'Suspended'} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(u.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        {u.status === 'active' ? (
                          <>
                            <UserX className="w-3.5 h-3.5 text-rose-600" />
                            Suspend
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                            Activate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <div
                key={cat.id}
                className="surface-card rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{cat.name}</h3>
                    <button
                      type="button"
                      onClick={() => setDeleteCatId(cat.id)}
                      className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{cat.description}</p>
                </div>
                <p className="text-xs text-slate-600 mt-4 pt-3 border-t border-slate-100 tabular-nums">
                  {count} registered {count === 1 ? 'product' : 'products'}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Add Product Category"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAddCategory} className="space-y-4">
          <div>
            <label htmlFor="category-name" className="block text-xs font-medium text-slate-700 mb-1.5">Category name</label>
            <input
              id="category-name"
              type="text"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. Industrial Sensors"
              className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              required
            />
          </div>
          <div>
            <label htmlFor="category-description" className="block text-xs font-medium text-slate-700 mb-1.5">Description</label>
            <textarea
              id="category-description"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              rows={3}
              placeholder="Brief description of products in this category"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCatModalOpen(false)}
              className="h-9 px-4 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Save Category
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteCatId)}
        onClose={() => setDeleteCatId(null)}
        onConfirm={() => {
          if (deleteCatId) {
            deleteCategory(deleteCatId);
            showToast('Category removed', 'Updated category list.', 'info');
          }
        }}
        title="Delete category?"
        message="Existing products keeping this category label will remain intact, but it will no longer appear in registration dropdowns."
        confirmLabel="Delete"
        destructive
      />
    </div>
  );
}
