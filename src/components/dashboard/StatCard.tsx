import React from 'react';
import { Link } from 'react-router-dom';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  to?: string;
}

export function StatCard({ label, value, hint, icon: Icon, to }: StatCardProps) {
  const inner = (
    <div className="surface-card-hover rounded-2xl p-5 h-full flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
          <Icon className="w-4 h-4" aria-hidden="true" />
        </div>
      </div>
      <div className="mt-4">
        <div className="text-[28px] leading-none font-bold tracking-[-0.03em] text-slate-950 tabular-nums font-display">
          {value}
        </div>
        {hint && <p className="text-xs text-slate-500 mt-2">{hint}</p>}
      </div>
    </div>
  );

  if (to) {
    const ariaLabel = hint ? `${label}: ${value}. ${hint}` : `${label}: ${value}`;
    return (
      <Link to={to} aria-label={ariaLabel} className="block h-full focus-visible:rounded-2xl">
        {inner}
      </Link>
    );
  }
  return inner;
}
