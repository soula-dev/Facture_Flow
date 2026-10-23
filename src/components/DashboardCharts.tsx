'use client';

import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from 'recharts';
import { Clock, Calendar, TrendingUp } from 'lucide-react';
import { AnalyticsSummary, AnalyticsTimeframe } from '@/types';

interface DashboardChartsProps {
  timeframe: AnalyticsTimeframe;
  analytics: AnalyticsSummary | null;
  t: any;
  formatCurrency: (val: number) => string;
}

export default function DashboardCharts({
  timeframe,
  analytics,
  t,
  formatCurrency,
}: DashboardChartsProps) {
  return (
    <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800/80 shadow-xl backdrop-blur-md">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              {timeframe === 'daily' && <Clock className="w-4 h-4 text-indigo-400" />}
              {timeframe === 'monthly' && <Calendar className="w-4 h-4 text-indigo-400" />}
              {timeframe === 'yearly' && <TrendingUp className="w-4 h-4 text-indigo-400" />}
              {timeframe === 'daily'
                ? t.dashboard.hourlyVelocity
                : timeframe === 'monthly'
                ? t.dashboard.monthlyPerformance
                : t.dashboard.yoyComparison}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            {timeframe === 'daily'
              ? t.dashboard.hourlySubtitle
              : timeframe === 'monthly'
              ? 'Historique financier sur les 6 derniers mois avec TVA déduite'
              : 'Comparaison pluriannuelle du chiffre d’affaires et de la valorisation des stocks'}
          </p>
        </div>

        {/* Quick Status Tag */}
        <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
          {timeframe.toUpperCase()} MODE
        </span>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {timeframe === 'daily' ? (
            /* Daily Hourly Sales Velocity Bar Chart */
            <BarChart data={analytics?.hourlySalesVelocity || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="hour" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} tickFormatter={(v) => `${v} DZD`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  borderColor: '#27272a',
                  borderRadius: '1rem',
                  fontSize: '12px',
                }}
                formatter={(val: any) => [formatCurrency(Number(val) || 0), 'Ventes']}
                labelFormatter={(label) => `Créneau : ${label}`}
              />
              <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                {(analytics?.hourlySalesVelocity || []).map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.revenue > 1500 ? '#6366f1' : entry.revenue > 0 ? '#818cf8' : '#27272a'}
                  />
                ))}
              </Bar>
            </BarChart>
          ) : timeframe === 'monthly' ? (
            /* Monthly Revenue vs Cost Area Chart */
            <AreaChart data={analytics?.monthlyTrends || []}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="month" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  borderColor: '#27272a',
                  borderRadius: '1rem',
                  fontSize: '12px',
                }}
                formatter={(val: any) => [formatCurrency(Number(val) || 0)]}
              />
              <Legend />
              <Area
                type="monotone"
                name="Chiffre d’Affaires"
                dataKey="revenue"
                stroke="#6366f1"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorRev)"
              />
              <Area
                type="monotone"
                name="Bénéfice Net"
                dataKey="netProfit"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorNet)"
              />
            </AreaChart>
          ) : (
            /* Yearly Comparison Bar Chart */
            <BarChart data={analytics?.yearlyComparison || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="year" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  borderColor: '#27272a',
                  borderRadius: '1rem',
                  fontSize: '12px',
                }}
                formatter={(val: any) => [formatCurrency(Number(val) || 0)]}
              />
              <Legend />
              <Bar name="Chiffre d’Affaires" dataKey="turnover" fill="#6366f1" radius={[6, 6, 0, 0]} />
              <Bar name="Valorisation Stock" dataKey="retailValuation" fill="#a855f7" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
