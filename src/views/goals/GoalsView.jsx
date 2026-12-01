'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Target, Plus, Loader2, Award } from 'lucide-react';

export default function GoalsView() {
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Form State
  const [targetReductionPct, setTargetReductionPct] = useState('10');
  const [periodMonths, setPeriodMonths] = useState('1');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [error, setError] = useState(null);

  // Fetch Goals
  const { data: goals, isLoading, isError } = useQuery({
    queryKey: ['goals'],
    queryFn: async () => {
      const res = await fetch('/api/goals');
      if (!res.ok) throw new Error('Failed to fetch goals');
      return res.json();
    },
  });

  // Create Goal Mutation
  const createGoalMutation = useMutation({
    mutationFn: async (newGoal) => {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newGoal),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to create goal');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      setIsFormOpen(false);
      // Reset form
      setTargetReductionPct('10');
      setPeriodMonths('1');
      setStartDate(new Date().toISOString().split('T')[0]);
      setError(null);
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const parsedPct = parseFloat(targetReductionPct);
    const parsedMonths = parseInt(periodMonths);

    if (isNaN(parsedPct) || parsedPct <= 0 || parsedPct > 100) {
      setError('Target reduction must be between 1% and 100%');
      return;
    }

    if (isNaN(parsedMonths) || parsedMonths < 1) {
      setError('Period must be at least 1 month');
      return;
    }

    try {
      await createGoalMutation.mutateAsync({
        targetReductionPct: parsedPct,
        periodMonths: parsedMonths,
        startDate: new Date(startDate),
      });
    } catch (err) {
      setError(err.message || 'Failed to create goal');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Reduction Goals</h1>
          <p className="text-sm text-slate-400">Set carbon reduction targets and track progress over time.</p>
        </div>
        {!isFormOpen && (
          <button
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20"
          >
            <Plus className="h-4 w-4" />
            <span>Create Goal</span>
          </button>
        )}
      </div>

      {/* Goal Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-800 bg-[#111827]/70 p-6 shadow-xl backdrop-blur-sm animate-in fade-in duration-250"
        >
          <h3 className="text-lg font-bold text-white">Create Reduction Goal</h3>

          {error && (
            <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-sm text-rose-400">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* Target Reduction */}
            <div className="space-y-1.5">
              <label htmlFor="targetReduction" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Target Reduction (%)
              </label>
              <div className="relative flex rounded-lg">
                <input
                  type="number"
                  min="1"
                  max="100"
                  id="targetReduction"
                  value={targetReductionPct}
                  onChange={(e) => setTargetReductionPct(e.target.value)}
                  required
                  className="h-10 w-full rounded-l-lg border border-r-0 border-slate-800 bg-[#0F172A] px-3 text-sm text-slate-200 transition focus:border-emerald-500/50 focus:outline-none"
                />
                <span className="flex h-10 items-center justify-center rounded-r-lg border border-l-0 border-slate-800 bg-slate-900 px-3 text-xs font-medium text-slate-400 shrink-0">
                  %
                </span>
              </div>
            </div>

            {/* Period */}
            <div className="space-y-1.5">
              <label htmlFor="period" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Period Duration
              </label>
              <select
                id="period"
                value={periodMonths}
                onChange={(e) => setPeriodMonths(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-800 bg-[#0F172A] px-3 text-sm text-slate-200 transition focus:border-emerald-500/50 focus:outline-none"
              >
                <option value="1">1 Month</option>
                <option value="3">3 Months</option>
                <option value="6">6 Months</option>
                <option value="12">12 Months (1 Year)</option>
              </select>
            </div>

            {/* Start Date */}
            <div className="space-y-1.5">
              <label htmlFor="startDate" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Goal Start Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  id="startDate"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  className="h-10 w-full rounded-lg border border-slate-800 bg-[#0F172A] px-3 pl-10 text-sm text-slate-200 transition focus:border-emerald-500/50 focus:outline-none"
                />
                <Calendar className="absolute left-3 top-3.5 h-4 w-4 text-slate-500 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createGoalMutation.isPending}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {createGoalMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Activate Goal</span>
            </button>
          </div>
        </form>
      )}

      {/* Goals Display */}
      {isLoading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-6 text-center text-rose-400 text-sm">
          Failed to retrieve goals. Please check your network or database connection.
        </div>
      ) : goals && goals.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#111827]/20 p-12 text-center">
          <Target className="mx-auto h-12 w-12 text-slate-600 mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">No active goals</h3>
          <p className="text-sm text-slate-400 mb-6 max-w-sm mx-auto">
            You have not set any carbon reduction goals yet. Setting reduction targets compared to previous baselines is the best way to control emissions.
          </p>
          {!isFormOpen && (
            <button
              onClick={() => setIsFormOpen(true)}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              Configure Goal
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {goals?.map((goal) => {
            const isCompleted = goal.progressPct >= 100;
            const savings = Math.max(0, goal.baselineEmissions - goal.currentEmissions);
            const targetSavings = goal.baselineEmissions * (goal.targetReductionPct / 100);

            return (
              <div
                key={goal.id}
                className="rounded-2xl border border-slate-800 bg-[#111827]/50 p-6 shadow-md backdrop-blur-sm relative overflow-hidden"
              >
                {isCompleted && (
                  <div className="absolute top-0 right-0 w-[120px] h-[120px] bg-emerald-500/5 rounded-full blur-[30px] pointer-events-none" />
                )}

                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-emerald-400 shrink-0" />
                    <h3 className="text-base font-bold text-white">
                      {goal.targetReductionPct}% Reduction Goal
                    </h3>
                  </div>
                  {isCompleted && (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-400 border border-emerald-500/20">
                      <Award className="h-3.5 w-3.5" />
                      Target Achieved
                    </span>
                  )}
                </div>

                <div className="mt-4 text-xs text-slate-400">
                  Started:{' '}
                  <span className="font-medium text-slate-300">
                    {new Date(goal.startDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>{' '}
                  • Duration: <span className="font-medium text-slate-300">{goal.periodMonths} month(s)</span>
                </div>

                <div className="mt-6 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-400">Reduction Progress</span>
                    <span className="text-emerald-400">{goal.progressPct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      style={{ width: `${goal.progressPct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-800/80 pt-4 text-center">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Baseline</p>
                    <p className="mt-1 text-sm font-bold text-slate-300">
                      {goal.baselineEmissions.toLocaleString()}{' '}
                      <span className="text-[10px] font-normal text-slate-500">kg</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Current</p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {goal.currentEmissions.toLocaleString()}{' '}
                      <span className="text-[10px] font-normal text-slate-500">kg</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Target Max</p>
                    <p className="mt-1 text-sm font-bold text-slate-300">
                      {goal.targetEmissions.toLocaleString()}{' '}
                      <span className="text-[10px] font-normal text-slate-500">kg</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-slate-800/60 bg-slate-900/30 p-3 text-xs leading-relaxed text-slate-400">
                  {goal.baselineEmissions === 0 ? (
                    'No activities logged in the prior period. We cannot calculate a baseline comparison yet.'
                  ) : (
                    <>
                      You saved <span className="font-semibold text-emerald-400">{Math.round(savings)} kg CO2e</span> so
                      far out of your <span className="font-semibold text-white">{Math.round(targetSavings)} kg</span> saving
                      target. Stay under <span className="font-semibold text-white">{Math.round(goal.targetEmissions)} kg</span> in
                      this period to hit your goal.
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
