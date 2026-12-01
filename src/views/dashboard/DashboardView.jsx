'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import AIRecommendations from '@/components/airecommendations';
import { ArrowDownRight, ArrowUpRight, Loader2, Sparkles, TrendingDown, TrendingUp, AlertTriangle } from 'lucide-react';
import CategoryBreakdownChart from '@/components/charts/CategoryBreakdownChart';
import TrendChart from '@/components/charts/TrendChart';

export default function DashboardView() {
  const { data: session } = useSession();
  const [period, setPeriod] = useState('month');

  const { data: stats, isLoading, isError, refetch } = useQuery({
    queryKey: ['stats-summary', period],
    queryFn: async () => {
      const res = await fetch(`/api/stats/summary?period=${period}`);
      if (!res.ok) throw new Error('Failed to fetch summary statistics');
      return res.json();
    },
  });

  const userRegion = session?.user?.region || 'US';

  // Math conversions:
  const getTreeEquivalence = (kg) => {
    let treeFactor = 22; // annual
    if (period === 'month') treeFactor = 22 / 12;
    if (period === 'week') treeFactor = 22 / 52;
    return Math.ceil(kg / treeFactor);
  };

  const getDrivingEquivalence = (kg) => {
    return Math.round(kg / 0.192);
  };

  if (isLoading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-400" />
          <p className="mt-2 text-sm text-slate-400">Assembling your ecological overview...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="text-center rounded-2xl border border-slate-800 bg-[#111827]/30 p-8 max-w-sm">
          <AlertTriangle className="mx-auto h-10 w-10 text-rose-400 mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">Failed to load statistics</h3>
          <p className="text-sm text-slate-400 mb-5">There was a problem querying the activity database.</p>
          <button
            onClick={() => refetch()}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const periodTotal = stats?.periodTotal ?? 0;
  const pctChange = stats?.percentageChange ?? 0;
  const isDecrease = pctChange < 0;

  return (
    //background
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Dashboard</h1>
          <p className="text-sm text-slate-400">
            Welcome back, <span className="font-semibold text-slate-200">{session?.user?.name || session?.user?.email}</span>. Here is your footprint.
          </p>

        </div>

        {/* Period Selector Tabs */}
        <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900/60 p-1">
          {['week', 'month', 'year'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                period === p
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
      {/* AI Sustainability Advisor */}
<AIRecommendations/>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Total Emissions Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#111827]/50 p-6 shadow-md backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-emerald-500/5 rounded-full blur-[40px] pointer-events-none" />
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Period Emissions</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{periodTotal.toLocaleString()}</span>
            <span className="text-sm font-semibold text-slate-400">kg CO2e</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs">
            {pctChange === 0 ? (
              <span className="font-medium text-slate-500">No change vs prior period</span>
            ) : isDecrease ? (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-semibold text-emerald-400">
                <ArrowDownRight className="h-3 w-3" />
                {Math.abs(pctChange)}% decrease
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-500/10 px-2.5 py-0.5 font-semibold text-rose-400">
                <ArrowUpRight className="h-3 w-3" />
                {pctChange}% increase
              </span>
            )}
            <span className="text-slate-500">from prior period</span>
          </div>
        </div>

        {/* Tree Offset Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#111827]/50 p-6 shadow-md backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-sky-500/5 rounded-full blur-[40px] pointer-events-none" />
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Offset Requirement</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{getTreeEquivalence(periodTotal)}</span>
            <span className="text-sm font-semibold text-slate-400">full-grown trees</span>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            Number of mature trees needed to absorb this footprint over the same period.
          </p>
        </div>

        {/* Driving Equivalence Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#111827]/50 p-6 shadow-md backdrop-blur-sm relative overflow-hidden sm:col-span-2 lg:col-span-1">
          <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-pink-500/5 rounded-full blur-[40px] pointer-events-none" />
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Driving Equivalent</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{getDrivingEquivalence(periodTotal).toLocaleString()}</span>
            <span className="text-sm font-semibold text-slate-400">km</span>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            Equivalent driving distance in an average petrol car to produce this amount of CO2e.
          </p>
        </div>
      </div>

      {/* Highlight/Recommendation Panel */}
      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex gap-3 items-start">
        <Sparkles className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs">
          <h4 className="font-semibold text-emerald-300">Insights & Tips</h4>
          <p className="mt-1 text-slate-300 leading-relaxed">
            {periodTotal === 0 ? (
              'You have no activities logged yet. Go to the "Activities" page to log your transportation, home energy, food consumption, or shopping logs and start your carbon tracking journey!'
            ) : isDecrease ? (
              <span className="inline-flex items-center gap-1">
                <TrendingDown className="h-3.5 w-3.5 inline text-emerald-400" />
                Great job! Your carbon emissions are down by {Math.abs(pctChange)}% compared to the prior period. Setting saving goals can help you lock in these changes.
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5 inline text-amber-400" />
                Your emissions rose by {pctChange}% compared to the prior period. Consider reducing meat consumption or switching to public commuting alternatives.
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Trend Line/Area Chart */}
        <div className="lg:col-span-2">
          {stats && <TrendChart data={stats.trend} period={period} region={userRegion} />}
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="lg:col-span-1">
          {stats && <CategoryBreakdownChart data={stats.totalsByCategory} />}
        </div>
      </div>
    </div>
  );
}
