
'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

import {
    Sparkles,
    Leaf,
    Activity,
    TrendingUp,
    Loader2,
    RefreshCw,
    AlertCircle
} from 'lucide-react';

const categoryColors = {
    transport: 'bg-blue-400',
    energy: 'bg-emerald-400',
    food: 'bg-amber-400',
    shopping: 'bg-purple-400'
};

export default function AIRecommendations() {

    const [recommendations, setRecommendations] = useState('');
    const [emissionData, setEmissionData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const generateRecommendations = async () => {

        setLoading(true);
        setError('');

        try {

            const response = await fetch(
                '/api/ai/recommendations',
                {
                    method: 'POST'
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || 'Failed to generate recommendations'
                );
            }

            setRecommendations(data.recommendations);
            setEmissionData(data.emissionData);

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);

        }
    };

    const categories = Object.entries(
        emissionData?.categoryBreakdown || {}
    );

    const largestCategory = categories.reduce(
        (largest, current) =>
            current[1] > largest[1] ? current : largest,
        ['None', 0]
    );

    const totalEmissions = emissionData?.totalEmissions || 0;

    const largestPercentage = totalEmissions > 0
        ? ((largestCategory[1] / totalEmissions) * 100).toFixed(1)
        : 0;

    return (

        <section className="space-y-6 rounded-2xl border
            border-slate-800 bg-[#111827]/60 p-6 shadow-lg">

            {/* Header */}

            <div className="flex items-center gap-4">

                <div className="rounded-xl border border-emerald-500/20
                    bg-emerald-500/10 p-3">

                    <Sparkles className="h-7 w-7 text-emerald-400" />

                </div>

                <div>

                    <h2 className="text-xl font-bold text-white">
                        AI Sustainability Advisor
                    </h2>

                    <p className="text-xs text-slate-400">
                        Powered by Google Gemini
                    </p>

                </div>

            </div>

            <p className="text-sm leading-relaxed text-slate-400">

                Discover personalized strategies to reduce your
                environmental impact based on your recorded
                carbon emissions over the last 30 days.

            </p>

            {/* Emission Summary Cards */}

            {emissionData && (

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                    {/* Total Emissions */}

                    <div className="rounded-xl border border-slate-800
                        bg-slate-900/70 p-4">

                        <Leaf className="mb-3 h-5 w-5 text-emerald-400" />

                        <p className="text-xs text-slate-400">
                            Total Emissions
                        </p>

                        <p className="mt-2 text-2xl font-bold text-emerald-400">
                            {totalEmissions} kg
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            CO₂e · Last 30 days
                        </p>

                    </div>

                    {/* Activity Count */}

                    <div className="rounded-xl border border-slate-800
                        bg-slate-900/70 p-4">

                        <Activity className="mb-3 h-5 w-5 text-blue-400" />

                        <p className="text-xs text-slate-400">
                            Activities Analyzed
                        </p>

                        <p className="mt-2 text-2xl font-bold text-white">
                            {emissionData.activityCount}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            Recorded activities
                        </p>

                    </div>

                    {/* Largest Contributor */}

                    <div className="rounded-xl border border-slate-800
                        bg-slate-900/70 p-4">

                        <TrendingUp className="mb-3 h-5 w-5 text-amber-400" />

                        <p className="text-xs text-slate-400">
                            Largest Contributor
                        </p>

                        <p className="mt-2 text-2xl font-bold
                            capitalize text-amber-400">

                            {largestCategory[0]}

                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            {largestPercentage}% of total emissions
                        </p>

                    </div>

                </div>

            )}

            {/* Category Breakdown */}

            {emissionData && (

                <div className="space-y-4 rounded-xl border
                    border-slate-800 bg-slate-900/50 p-5">

                    <h3 className="font-semibold text-white">
                        Emission Breakdown
                    </h3>

                    {categories.map(([category, value]) => {

                        const percentage = totalEmissions > 0
                            ? (value / totalEmissions) * 100
                            : 0;

                        return (

                            <div key={category} className="space-y-2">

                                <div className="flex items-center
                                    justify-between text-sm">

                                    <span className="capitalize text-slate-300">
                                        {category}
                                    </span>

                                    <span className="text-slate-400">
                                        {value.toFixed(2)} kg CO₂e
                                    </span>

                                </div>

                                <div className="h-2 overflow-hidden
                                    rounded-full bg-slate-800">

                                    <div
                                        className={`h-full rounded-full
                                            transition-all duration-700
                                            ${categoryColors[category]
                                            || 'bg-slate-400'}`}

                                        style={{
                                            width: `${Math.min(100, Math.max(0, percentage))}%`
                                        }}
                                    />

                                </div>

                            </div>

                        );

                    })}

                </div>

            )}

            {/* Loading State */}

            {loading && (

                <div role="status" className="flex flex-col items-center
                    justify-center rounded-xl border border-emerald-500/20
                    bg-emerald-500/5 py-10">

                    <Loader2 className="h-8 w-8 animate-spin
                        text-emerald-400" />

                    <p className="mt-4 font-medium text-emerald-400">
                        Analyzing your carbon footprint...
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                        Gemini is preparing personalized recommendations.
                    </p>

                </div>

            )}

            {/* Error Message */}

            {error && (

                <div role="alert" className="flex items-center gap-3
                    rounded-xl border border-rose-500/20
                    bg-rose-500/10 p-4 text-sm text-rose-400">

                    <AlertCircle className="h-5 w-5 shrink-0" />

                    {error}

                </div>

            )}

            {/* AI Recommendations */}

            {recommendations && !loading && (

                <div className="rounded-xl border border-emerald-500/20
                    bg-emerald-500/5 p-5">

                    <div className="mb-5 flex items-center gap-2">

                        <Sparkles className="h-5 w-5 text-emerald-400" />

                        <h3 className="font-semibold text-emerald-400">
                            Your Personalized AI Insights
                        </h3>

                    </div>

                    <div className="space-y-3 text-sm
                        leading-relaxed text-slate-300">

                        <ReactMarkdown
                            components={{

                                h1: ({ children }) => (
                                    <h3 className="mt-5 text-lg
                                        font-bold text-emerald-400">
                                        {children}
                                    </h3>
                                ),

                                h2: ({ children }) => (
                                    <h3 className="mt-5 text-base
                                        font-bold text-emerald-400">
                                        {children}
                                    </h3>
                                ),

                                h3: ({ children }) => (
                                    <h4 className="mt-4 font-semibold
                                        text-emerald-300">
                                        {children}
                                    </h4>
                                ),

                                strong: ({ children }) => (
                                    <strong className="font-semibold text-white">
                                        {children}
                                    </strong>
                                ),

                                p: ({ children }) => (
                                    <p className="mb-3">
                                        {children}
                                    </p>
                                ),

                                ul: ({ children }) => (
                                    <ul className="list-disc space-y-2 pl-5">
                                        {children}
                                    </ul>
                                ),

                                ol: ({ children }) => (
                                    <ol className="list-decimal space-y-2 pl-5">
                                        {children}
                                    </ol>
                                )

                            }}
                        >

                            {recommendations}

                        </ReactMarkdown>

                    </div>

                </div>

            )}

            {/* Generate Button */}

            <button
                type="button"
                onClick={generateRecommendations}
                disabled={loading}
                className="flex w-full items-center justify-center
                    gap-2 rounded-xl bg-emerald-500 px-5 py-3
                    text-sm font-bold text-slate-950 transition-all
                    hover:bg-emerald-400
                    disabled:cursor-not-allowed disabled:opacity-50"
            >

                {loading ? (

                    <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Generating Recommendations...
                    </>

                ) : recommendations ? (

                    <>
                        <RefreshCw className="h-4 w-4" />
                        Regenerate AI Recommendations
                    </>

                ) : (

                    <>
                        <Sparkles className="h-4 w-4" />
                        Generate AI Recommendations
                    </>

                )}

            </button>

            <p className="text-center text-xs text-slate-500">

                AI-generated suggestions are based on your
                recorded activity data and may not always be accurate.

            </p>

        </section>

    );
}
