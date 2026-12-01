'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Info, Loader2 } from 'lucide-react';

const CATEGORIES = [
  { id: 'transport', label: 'Transport' },
  { id: 'energy', label: 'Energy' },
  { id: 'food', label: 'Food & Dining' },
  { id: 'shopping', label: 'Shopping' },
];


export default function ActivityForm({ initialData, onSubmit, onCancel }) {
  const [category, setCategory] = useState(initialData?.category || 'transport');
  const [subtype, setSubtype] = useState(initialData?.subtype || '');
  const [quantity, setQuantity] = useState(initialData?.quantity ? String(initialData.quantity) : '');
  const [date, setDate] = useState(() => {
    if (initialData?.date) {
      const d = new Date(initialData.date);
      return d.toISOString().split('T')[0];
    }
    return new Date().toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch emission factors for the selected category
  const { data: factors, isLoading, isError } = useQuery({
    queryKey: ['emission-factors', category],
    queryFn: async () => {
      const res = await fetch(`/api/emission-factors?category=${category}`);
      if (!res.ok) throw new Error('Failed to fetch emission factors');
      return res.json();
    },
  });

  // Automatically select the first subtype when factors change, unless in edit mode or already set
  useEffect(() => {
    if (factors && factors.length > 0) {
      const matchesInitialSubtype = factors.some(f => f.subtype === initialData?.subtype);
      if (initialData && matchesInitialSubtype && category === initialData.category) {
        setSubtype(initialData.subtype);
      } else {
        // Only override if the current selected subtype is not in the new category factors
        const isCurrentSubtypeValid = factors.some(f => f.subtype === subtype);
        if (!isCurrentSubtypeValid) {
          setSubtype(factors[0].subtype);
        }
      }
    } else {
      setSubtype('');
    }
  }, [factors, category, initialData, subtype]);

  // Find the selected factor to display its unit
  const selectedFactor = factors?.find((f) => f.subtype === subtype);
  const displayUnit =
  category === 'shopping'
    ? 'INR'
    : selectedFactor?.unit || 'units';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const parsedQuantity = parseFloat(quantity);
    if (isNaN(parsedQuantity) || parsedQuantity <= 0) {
      setError('Please enter a positive number for quantity.');
      return;
    }

    if (!subtype) {
      setError('Please select an activity type.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        category,
        subtype,
        quantity: parsedQuantity,
        unit: displayUnit,
        date,
        notes: notes.trim() || undefined,
      });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getSubtypeLabel = (sub) => {
    return sub
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-800 bg-[#111827]/70 p-6 shadow-xl backdrop-blur-sm">
      <h3 className="text-lg font-bold text-white">
        {initialData?.id ? 'Edit Activity Entry' : 'Log New Activity'}
      </h3>

      {error && (
        <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-sm text-rose-400">
          {error}
        </div>
      )}

      {/* Category Tabs */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Category</label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-lg border px-3 py-2 text-center text-sm font-medium transition duration-200 ${
                category === cat.id
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Subtype Dropdown */}
        <div className="space-y-2">
          <label htmlFor="subtype" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Activity Type
          </label>
          <div className="relative">
            {isLoading ? (
              <div className="flex h-10 w-full items-center rounded-lg border border-slate-800 bg-slate-900/60 px-3 text-sm text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-emerald-400" />
                Loading types...
              </div>
            ) : isError ? (
              <div className="text-xs text-rose-400">Failed to load activity types.</div>
            ) : (
              <select
                id="subtype"
                value={subtype}
                onChange={(e) => setSubtype(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-800 bg-[#0F172A] px-3 text-sm text-slate-200 transition focus:border-emerald-500/50 focus:outline-none"
              >
                {factors && factors.length > 0 ? (
                  factors.map((f) => (
                    <option key={f.id} value={f.subtype}>
                      {getSubtypeLabel(f.subtype)} ({f.region})
                    </option>
                  ))
                ) : (
                  <option value="">No types available</option>
                )}
              </select>
            )}
          </div>
        </div>

        {/* Quantity Input */}
        <div className="space-y-2">
         <label htmlFor="quantity" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
  {category === 'shopping' ? 'Purchase Amount' : 'Quantity'}
</label>
          <div className="relative flex rounded-lg">
            <input
              type="number"
              step="any"
              id="quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder={category === 'shopping' ? 'e.g. 2000' : 'e.g. 25'}
              required
              className="h-10 w-full rounded-l-lg border border-r-0 border-slate-800 bg-[#0F172A] px-3 text-sm text-slate-200 transition focus:border-emerald-500/50 focus:outline-none"
            />
            <span className="flex h-10 items-center justify-center rounded-r-lg border border-l-0 border-slate-800 bg-slate-900 px-3 text-xs font-medium text-slate-400 shrink-0 min-w-[50px]">
              {displayUnit}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Date Input */}
        <div className="space-y-2">
          <label htmlFor="date" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Date
          </label>
          <div className="relative">
            <input
              type="date"
              id="date"
              value={date}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setDate(e.target.value)}
              required
              className="h-10 w-full rounded-lg border border-slate-800 bg-[#0F172A] px-3 pl-10 text-sm text-slate-200 transition focus:border-emerald-500/50 focus:outline-none"
            />
            <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-500 pointer-events-none" />
          </div>
        </div>

        {/* Unit Reference Info banner */}
        <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/30 px-4 py-2 text-xs text-slate-400 sm:h-10 sm:mt-8">
          <Info className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>
            {selectedFactor
              ? `Factor: ${selectedFactor.factorKg} kg CO2e / ${selectedFactor.unit} (${selectedFactor.region})`
              : 'Select a type to see its factor.'}
          </span>
        </div>
      </div>

      {/* Notes Textarea */}
      <div className="space-y-2">
        <label htmlFor="notes" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Notes (Optional)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Round trip commute to office, organic local meat..."
          rows={2}
          className="w-full rounded-lg border border-slate-800 bg-[#0F172A] p-3 text-sm text-slate-200 transition focus:border-emerald-500/50 focus:outline-none"
        />
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting || isLoading}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{initialData?.id ? 'Save Changes' : 'Log Activity'}</span>
        </button>
      </div>
    </form>
  );
}
