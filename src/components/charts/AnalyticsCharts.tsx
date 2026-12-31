import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import type { Product } from '../../types';
import { getWarrantyState } from '../../utils/warranty';

const CHART_COLORS = ['#0b162c', '#4f46e5', '#334155', '#6366f1', '#64748b', '#818cf8', '#94a3b8'];

export function RegistrationTrendChart({ products }: { products: Product[] }) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const counts = new Array(12).fill(0);

  products.forEach((p) => {
    const d = new Date(p.registeredDate);
    if (!Number.isNaN(d.getTime())) {
      counts[d.getMonth()] += 1;
    }
  });

  const data = months.map((month, idx) => ({
    month,
    registrations: counts[idx],
    cumulative: counts.slice(0, idx + 1).reduce((a, b) => a + b, 0),
  }));

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={{ stroke: '#e2e8f0' }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0b162c',
              border: 'none',
              borderRadius: '8px',
              color: '#ffffff',
              fontSize: '12px',
            }}
            itemStyle={{ color: '#e2e8f0' }}
          />
          <Area
            type="monotone"
            dataKey="registrations"
            name="Monthly Registrations"
            stroke="#4f46e5"
            strokeWidth={2}
            fill="url(#regGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyBarChart({ products }: { products: Product[] }) {
  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const data = months.map((label, idx) => {
    const targetMonth = idx + 6;
    const count = products.filter((p) => {
      const d = new Date(p.registeredDate);
      return !Number.isNaN(d.getTime()) && d.getMonth() === targetMonth;
    }).length;
    const scans = products
      .filter((p) => {
        const d = new Date(p.registeredDate);
        return !Number.isNaN(d.getTime()) && d.getMonth() === targetMonth;
      })
      .reduce((acc, p) => acc + p.verificationCount, 0);
    return { month: label, products: count, scans };
  });

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={{ stroke: '#e2e8f0' }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0b162c',
              border: 'none',
              borderRadius: '8px',
              color: '#ffffff',
              fontSize: '12px',
            }}
            itemStyle={{ color: '#e2e8f0' }}
          />
          <Bar dataKey="products" name="Registered" fill="#0b162c" radius={[4, 4, 0, 0]} maxBarSize={36} />
          <Bar dataKey="scans" name="QR Scans" fill="#4f46e5" radius={[4, 4, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryDistributionChart({ products }: { products: Product[] }) {
  const map = new Map<string, number>();
  products.forEach((p) => {
    map.set(p.category, (map.get(p.category) || 0) + 1);
  });
  const data = Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  if (data.length === 0) {
    return (
      <div className="h-[220px] flex items-center justify-center text-xs text-slate-500">
        No product category data available yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="h-[220px] w-[220px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={88}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, idx) => (
                <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#0b162c',
                border: 'none',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '12px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex-1 w-full space-y-2.5">
        {data.map((entry, idx) => {
          const pct = products.length ? Math.round((entry.value / products.length) * 100) : 0;
          return (
            <div key={entry.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                  aria-hidden="true"
                />
                <span className="text-slate-700 font-medium truncate">{entry.name}</span>
              </div>
              <span className="text-slate-500 tabular-nums shrink-0 ml-2">
                {entry.value} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function WarrantyBreakdownChart({ products }: { products: Product[] }) {
  const counts = { Active: 0, 'Expiring Soon': 0, Expired: 0 };
  products.forEach((p) => {
    counts[getWarrantyState(p.warrantyEndDate)] += 1;
  });
  const data = [
    { name: 'Active', value: counts.Active, color: '#059669' },
    { name: 'Expiring Soon', value: counts['Expiring Soon'], color: '#d97706' },
    { name: 'Expired', value: counts.Expired, color: '#e11d48' },
  ];

  return (
    <div className="space-y-3">
      {data.map((row) => {
        const pct = products.length ? Math.round((row.value / products.length) * 100) : 0;
        return (
          <div key={row.name}>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-700">{row.name}</span>
              <span className="text-slate-500 tabular-nums">
                {row.value} products · {pct}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${pct}%`, backgroundColor: row.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
