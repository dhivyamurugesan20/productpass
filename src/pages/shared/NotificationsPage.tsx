import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Trash2, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader, EmptyState } from '../../components/common/UIControls';
import { formatDateTime } from '../../utils/formatters';

export function NotificationsPage() {
  const { user } = useAuth();
  const {
    getVisibleNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useData();
  const { showToast } = useToast();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items = getVisibleNotifications(user);
  const unreadCount = items.filter((n) => !n.read).length;
  const visible = filter === 'unread' ? items.filter((n) => !n.read) : items;

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Notifications"
        subtitle={`${unreadCount} unread updates across registrations, warranties, transfers, and service records.`}
        actions={
          unreadCount > 0 && (
            <button
              type="button"
              onClick={() => {
                markAllNotificationsRead(user);
                showToast('All caught up', 'Marked all notifications as read.', 'info');
              }}
              className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark all as read
            </button>
          )
        }
      />

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
            filter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
          }`}
        >
          All ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
            filter === 'unread' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications here"
          description={
            filter === 'unread'
              ? 'You have read all incoming alerts.'
              : 'Events from registrations, transfers, and service centers will appear here.'
          }
        />
      ) : (
        <div className="surface-card rounded-2xl divide-y divide-slate-100 overflow-hidden">
          {visible.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex items-start justify-between gap-4 ${
                !n.read ? 'bg-indigo-50/35' : 'bg-white'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3
                    className={`text-sm ${
                      !n.read ? 'font-semibold text-slate-900' : 'font-medium text-slate-700'
                    }`}
                  >
                    {n.title}
                  </h3>
                  {!n.read && (
                    <span className="text-[11px] font-medium text-indigo-700">Unread</span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                  <span className="tabular-nums">{formatDateTime(n.createdAt)}</span>
                  <span className="capitalize">{n.type}</span>
                  {n.link && (
                    <Link
                      to={n.link}
                      onClick={() => markNotificationRead(n.id)}
                      className="text-indigo-600 font-medium hover:underline"
                    >
                      Open details →
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                    title="Mark as read"
                    aria-label={`Mark "${n.title}" as read`}
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteNotification(n.id)}
                  className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  title="Delete notification"
                  aria-label={`Delete notification "${n.title}"`}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
