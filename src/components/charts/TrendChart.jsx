'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Info } from 'lucide-react';

export default function TrendChart({ data, period, region }) {
  // Calculate average limits (approximate figures: US ~16t/yr, UK/Global ~5t/yr, IN ~2.2t/yr)
  // We represent these relative to the chart's granularity:
  // Week/Month show daily values, Year shows monthly values.
  let limitKg = 0;
  let limitLabel = '';

  const getAnnualLimit = (reg) => {
    if (reg === 'US') return 16000;
    if (reg === 'IN') return 2200;
    return 5000; // UK / Global default
  };

  const annualLimit = getAnnualLimit(region);

  if (period === 'year') {
    // Monthly average
    limitKg = annualLimit / 12;
    limitLabel = `${region} Monthly Avg (${Math.round(limitKg)} kg)`;
  } else {
    // Daily average
    limitKg = annualLimit / 365;
    limitLabel = `${region} Daily Avg (${limitKg.toFixed(1)} kg)`;
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 shadow-xl">
          <p className="text-xs font-semibold text-slate-400">{label}</p>
          <p className="text-sm font-bold text-white mt-1">
            {payload[0].value.toLocaleString()} <span className="text-xs font-normal text-slate-400">kg CO2e</span>
          </p>
          {payload[0].value > limitKg ? (
            <p className="text-xs font-medium text-amber-400 mt-1">
              Above {region} average (+{Math.round(((payload[0].value - limitKg) / limitKg) * 100)}%)
            </p>
          ) : (
            <p className="text-xs font-medium text-emerald-400 mt-1">
              Below {region} average (-{Math.round(((limitKg - payload[0].value) / limitKg) * 100)}%)
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111827]/50 p-6 shadow-lg backdrop-blur-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-white">Emissions Trend</h3>
          <p className="text-xs text-slate-400">CO2e footprint plotted against national benchmarks</p>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-slate-500 bg-slate-900/40 border border-slate-800 rounded-lg px-2.5 py-1">
          <Info className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
          <span>
            Benchmarked to{' '}
            {region === 'US'
              ? 'US average (16 tons/yr)'
              : region === 'IN'
              ? 'India average (2.2 tons/yr)'
              : 'UK/Global average (5 tons/yr)'}
          </span>
        </div>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 20,
              left: -10,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient id="colorEmissions" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              dx={-5}
              tickFormatter={(value) => `${value} kg`}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={limitKg}
              stroke="#EF4444"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: limitLabel,
                position: 'top',
                fill: '#F87171',
                fontSize: 10,
                fontWeight: 'semibold',
              }}
            />
            <Area
              type="monotone"
              dataKey="emissions"
              stroke="#10B981"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorEmissions)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
