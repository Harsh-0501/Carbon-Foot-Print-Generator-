'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { AlertCircle } from 'lucide-react';

const CATEGORY_COLORS = {
  transport: '#0EA5E9', // Sky Blue
  energy: '#EAB308',    // Amber
  food: '#10B981',      // Emerald Green
  shopping: '#EC4899',  // Pink
};

const CATEGORY_LABELS = {
  transport: 'Transport',
  energy: 'Energy',
  food: 'Food',
  shopping: 'Shopping',
};

export default function CategoryBreakdownChart({ data }) {
  // Check if there is any data to display
  const total = data.transport + data.energy + data.food + data.shopping;

  const chartData = [
    { name: CATEGORY_LABELS.transport, value: data.transport, color: CATEGORY_COLORS.transport },
    { name: CATEGORY_LABELS.energy, value: data.energy, color: CATEGORY_COLORS.energy },
    { name: CATEGORY_LABELS.food, value: data.food, color: CATEGORY_COLORS.food },
    { name: CATEGORY_LABELS.shopping, value: data.shopping, color: CATEGORY_COLORS.shopping },
  ].filter((item) => item.value > 0);

  if (total === 0) {
    return (
      <div className="flex h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#111827]/40 p-6 text-center">
        <AlertCircle className="mb-2 h-10 w-10 text-slate-500" />
        <p className="text-sm font-semibold text-slate-400">No data logged yet</p>
        <p className="mt-1 text-xs text-slate-500">Log some activities to see your category breakdown.</p>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percent = ((data.value / total) * 100).toFixed(1);
      return (
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 shadow-xl">
          <p className="text-xs font-semibold text-slate-400">{data.name}</p>
          <p className="text-sm font-bold text-white mt-1">
            {data.value.toLocaleString()} <span className="text-xs font-normal text-slate-400">kg CO2e</span>
          </p>
          <p className="text-xs font-medium text-emerald-400 mt-0.5">{percent}% of total</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111827]/50 p-6 shadow-lg backdrop-blur-sm">
      <h3 className="text-base font-bold text-white mb-4">Carbon Footprint by Category</h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={95}
              paddingAngle={4}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="#111827" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value) => {
                const item = chartData.find((d) => d.name === value);
                const valStr = item ? ` (${Math.round(item.value).toLocaleString()} kg)` : '';
                return <span className="text-xs font-medium text-slate-300">{value}{valStr}</span>;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
