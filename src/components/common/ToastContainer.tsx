import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0"
      aria-relevant="additions text"
    >
      {toasts.map((toast) => {
        const isError = toast.variant === 'error';
        const Icon = isError
          ? AlertCircle
          : toast.variant === 'warning'
          ? AlertTriangle
          : toast.variant === 'info'
          ? Info
          : CheckCircle2;
        const iconColor = isError
          ? 'text-red-600'
          : toast.variant === 'warning'
          ? 'text-amber-600'
          : toast.variant === 'info'
          ? 'text-indigo-600'
          : 'text-emerald-600';

        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            aria-live={isError ? 'assertive' : 'polite'}
            className="pointer-events-auto flex items-start gap-3 bg-white border border-slate-200 rounded-lg shadow-lg p-3.5 text-slate-900"
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
              {toast.message && <p className="text-xs text-slate-600 mt-0.5">{toast.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-slate-700 p-0.5 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
