import type { WarrantyState } from '../types';

export function addMonths(dateStr: string, months: number): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;

  const targetDay = date.getUTCDate();
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDayOfTargetMonth = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
  ).getUTCDate();
  target.setUTCDate(Math.min(targetDay, lastDayOfTargetMonth));

  return target.toISOString().split('T')[0];
}

export function getDaysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return 0;

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getWarrantyState(warrantyEndDate: string): WarrantyState {
  const target = new Date(warrantyEndDate);
  if (Number.isNaN(target.getTime())) return 'Expired';

  const days = getDaysUntil(warrantyEndDate);
  if (days < 0) return 'Expired';
  if (days <= 60) return 'Expiring Soon';
  return 'Active';
}

export function getWarrantyProgress(startDate: string, endDate: string): number {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const now = Date.now();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 100;
  const pct = ((now - start) / (end - start)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}
