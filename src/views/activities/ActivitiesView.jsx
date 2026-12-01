'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Calendar, Filter, Loader2 } from 'lucide-react';
import ActivityForm from '@/components/forms/ActivityForm';

export default function ActivitiesView() {
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);

  // Filters State
  const [filterCategory, setFilterCategory] = useState('');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');

  // Fetch activities
  const { data: activities, isLoading, isError } = useQuery({
    queryKey: ['activities', filterCategory, filterFrom, filterTo],
    queryFn: async () => {
      let url = '/api/activities?';
      if (filterCategory) url += `category=${filterCategory}&`;
      if (filterFrom) url += `from=${filterFrom}&`;
      if (filterTo) url += `to=${filterTo}&`;

      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch activities');
      return res.json();
    },
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: async (newActivity) => {
      const res = await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newActivity),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to log activity');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      setIsFormOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await fetch(`/api/activities/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to update activity');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      setEditingActivity(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`/api/activities/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete activity');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['stats-summary'] });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });

  const getSubtypeLabel = (sub) => {
    return sub
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'transport':
        return 'text-sky-400 bg-sky-500/10 border-sky-500/20';
      case 'energy':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'food':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'shopping':
        return 'text-pink-400 bg-pink-500/10 border-pink-500/20';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const getCategoryLabel = (cat) => {
    if (cat === 'food') return 'Food & Dining';
    return cat.charAt(0).toUpperCase() + cat.slice(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Activities</h1>
          <p className="text-sm text-slate-400">View and manage your logged carbon activities.</p>
        </div>
        {!isFormOpen && !editingActivity && (
          <button
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20"
          >
            <Plus className="h-4 w-4" />
            <span>Add Activity</span>
          </button>
        )}
      </div>

      {/* Collapsible Form Panel */}
      {(isFormOpen || editingActivity) && (
        <div className="animate-in fade-in slide-in-from-top-4 duration-300">
          <ActivityForm
            initialData={editingActivity || undefined}
            onSubmit={async (data) => {
              if (editingActivity) {
                await updateMutation.mutateAsync({ id: editingActivity.id, data });
              } else {
                await createMutation.mutateAsync(data);
              }
            }}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingActivity(null);
            }}
          />
        </div>
      )}

      {/* Filters bar */}
      <div className="rounded-2xl border border-slate-800 bg-[#111827]/40 p-4 shadow-sm backdrop-blur-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 shrink-0">
            <Filter className="h-4 w-4 text-emerald-400" />
            <span>Filters</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 flex-grow">
            <div className="space-y-1">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0F172A] px-2.5 text-xs text-slate-300 focus:border-emerald-500/50 focus:outline-none"
              >
                <option value="">All Categories</option>
                <option value="transport">Transport</option>
                <option value="energy">Energy</option>
                <option value="food">Food</option>
                <option value="shopping">Shopping</option>
              </select>
            </div>

            <div className="relative">
              <input
                type="date"
                value={filterFrom}
                onChange={(e) => setFilterFrom(e.target.value)}
                placeholder="From date"
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0F172A] px-2.5 pl-8 text-xs text-slate-300 focus:border-emerald-500/50 focus:outline-none"
              />
              <Calendar className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
            </div>

            <div className="relative">
              <input
                type="date"
                value={filterTo}
                onChange={(e) => setFilterTo(e.target.value)}
                placeholder="To date"
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0F172A] px-2.5 pl-8 text-xs text-slate-300 focus:border-emerald-500/50 focus:outline-none"
              />
              <Calendar className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {(filterCategory || filterFrom || filterTo) && (
            <button
              onClick={() => {
                setFilterCategory('');
                setFilterFrom('');
                setFilterTo('');
              }}
              className="text-xs font-semibold text-rose-400 hover:text-rose-300 self-start lg:self-center transition"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Activities Table */}
      {isLoading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-6 text-center text-rose-400 text-sm">
          Failed to load activities. Please check your database connection and try again.
        </div>
      ) : activities && activities.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#111827]/20 p-12 text-center">
          <Calendar className="mx-auto h-12 w-12 text-slate-600 mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">No activities found</h3>
          <p className="text-sm text-slate-400 mb-6 max-w-sm mx-auto">
            {filterCategory || filterFrom || filterTo
              ? 'No activities fit the selected filter criteria. Try resetting them.'
              : 'You have not logged any activities yet. Start adding details to calculate your carbon impact.'}
          </p>
          {!isFormOpen && !editingActivity && (
            <button
              onClick={() => setIsFormOpen(true)}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 transition"
            >
              Log Your First Activity
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111827]/40 shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-[#0F172A] text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4 text-right">Quantity</th>
                  <th className="px-6 py-4 text-right">Impact (CO2e)</th>
                  <th className="px-6 py-4">Notes</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {activities?.map((activity) => (
                  <tr key={activity.id} className="hover:bg-slate-900/20 transition">
                    <td className="px-6 py-4 font-medium text-slate-300 whitespace-nowrap">
                      {new Date(activity.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${getCategoryColor(
                          activity.category
                        )}`}
                      >
                        {getCategoryLabel(activity.category)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-white font-medium whitespace-nowrap">
                      {getSubtypeLabel(activity.subtype)}
                    </td>

                    <td className="px-6 py-4 text-right font-medium whitespace-nowrap">
                      {activity.quantity.toLocaleString()}{' '}
                      <span className="text-xs text-slate-500 font-normal">{activity.unit}</span>
                    </td>

                    <td className="px-6 py-4 text-right font-extrabold text-white whitespace-nowrap">
                      {activity.co2eKg.toLocaleString()}{' '}
                      <span className="text-xs text-slate-400 font-normal">kg</span>
                    </td>

                    <td className="px-6 py-4 max-w-[200px] truncate text-slate-400 text-xs">
                      {activity.notes || '-'}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex justify-center items-center gap-3">
                        <button
                          onClick={() => {
                            setEditingActivity(activity);
                            setIsFormOpen(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="text-slate-400 hover:text-emerald-400 transition"
                          title="Edit log"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this activity log?')) {
                              deleteMutation.mutate(activity.id);
                            }
                          }}
                          className="text-slate-400 hover:text-rose-400 transition"
                          title="Delete log"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
