import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/UIControls';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { getRoleLabel } from '../../utils/formatters';

export function ProfileSettingsPage() {
  const { user, updateProfile } = useAuth();
  const { resetDemoData } = useData();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [organization, setOrganization] = useState(user?.organization || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState(user?.location || '');
  const [newPassword, setNewPassword] = useState('');
  const [resetOpen, setResetOpen] = useState(false);

  if (!user) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length > 0 && newPassword.length < 6) {
      showToast('Password too short', 'New password must be at least 6 characters long.', 'warning');
      return;
    }
    updateProfile({
      name: name.trim() || user.name,
      organization: organization.trim() || undefined,
      phone: phone.trim() || undefined,
      location: location.trim() || undefined,
      ...(newPassword.length >= 6 ? { password: newPassword } : {}),
    });
    setNewPassword('');
    showToast('Profile saved', 'Your account settings have been updated in LocalStorage.', 'success');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Profile Settings"
        subtitle="Manage your account details, security preferences, and local demo dataset."
      />

      <form
        onSubmit={handleSave}
        className="surface-card rounded-2xl p-6 space-y-5"
      >
        <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">{user.email}</p>
            <p className="text-xs text-indigo-600 font-medium mt-0.5">{getRoleLabel(user.role)}</p>
          </div>
          <span className="text-xs font-mono text-slate-400">{user.id}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-medium text-slate-700 mb-1.5">Full Name</label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="profile-org" className="block text-xs font-medium text-slate-700 mb-1.5">Organization</label>
            <input
              id="profile-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Optional"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="profile-phone" className="block text-xs font-medium text-slate-700 mb-1.5">Phone</label>
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="profile-location" className="block text-xs font-medium text-slate-700 mb-1.5">Location</label>
            <input
              id="profile-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, Country"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-password" className="block text-xs font-medium text-slate-700 mb-1.5">
            New Password (leave blank to keep current)
          </label>
          <input
            id="profile-password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="h-10 px-6 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </form>

      <div className="surface-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Reset Demo Registry Data</h2>
          <p className="text-xs text-slate-500 mt-1">
            Restores the original 20 sample products, 5 service records, 5 transfer requests, and 10
            notifications in LocalStorage.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 bg-white border border-rose-200 rounded-lg hover:bg-rose-50 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Data
        </button>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          showToast('Demo data restored', 'LocalStorage reset to initial sample records.', 'info');
        }}
        title="Reset all LocalStorage data?"
        message="Any products, service tickets, or ownership transfers you added will be replaced with the original sample dataset."
        confirmLabel="Reset Data"
        destructive
      />
    </div>
  );
}
