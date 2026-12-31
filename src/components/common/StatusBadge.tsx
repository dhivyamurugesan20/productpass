import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, XCircle, ShieldAlert, HelpCircle } from 'lucide-react';

interface StatusIndicatorProps {
  status: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'sm' }: StatusIndicatorProps) {
  const label = (status ?? '').trim() || 'Unknown';
  const s = label.toLowerCase();

  let color = 'text-slate-600';
  let Icon = HelpCircle;

  if (
    s === 'verified' ||
    s === 'verified product' ||
    s === 'active' ||
    s === 'completed' ||
    s === 'accepted'
  ) {
    color = 'text-emerald-700';
    Icon = CheckCircle2;
  } else if (s === 'expiring soon' || s === 'pending' || s === 'in progress') {
    color = 'text-amber-700';
    Icon = Clock;
  } else if (
    s === 'expired' ||
    s === 'rejected' ||
    s === 'suspended' ||
    s === 'unregistered product'
  ) {
    color = 'text-rose-700';
    Icon = XCircle;
  } else if (s === 'flagged' || s === 'suspicious or invalid identity') {
    color = 'text-red-700';
    Icon = ShieldAlert;
  } else if (s === 'cancelled') {
    color = 'text-slate-500';
    Icon = AlertTriangle;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap shrink-0 ${
        size === 'md' ? 'text-sm' : 'text-xs'
      } ${color}`}
    >
      <Icon className={size === 'md' ? 'w-4 h-4 shrink-0' : 'w-3.5 h-3.5 shrink-0'} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
