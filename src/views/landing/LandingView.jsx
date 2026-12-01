import Link from 'next/link';
import { Leaf, Plane, Home, Apple, ShoppingBag, BarChart3, Target, Zap } from 'lucide-react';

export default function LandingView() {
  const categories = [
    {
      title: 'Transport',
      description: 'Commutes, road trips, flights, and public transit carbon equivalents.',
      icon: Plane,
      color: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
    },
    {
      title: 'Home Energy',
      description: 'Electricity consumption and gas usage mapped per region.',
      icon: Home,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
    {
      title: 'Food & Diet',
      description: 'Dietary habits including meat, dairy, and agricultural impact.',
      icon: Apple,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      title: 'Shopping',
      description: 'Purchasing choices like electronics and clothing carbon costs.',
      icon: ShoppingBag,
      color: 'text-pink-400 bg-pink-500/10 border-pink-500/20',
    },
  ];

  const features = [
    {
      title: 'Automated CO2e Calculations',
      description: 'Input your raw activity metrics (km, kWh, kg) and let our validated calculation engine compute carbon impacts instantly using EPA & DEFRA standards.',
      icon: Zap,
    },
    {
      title: 'Interactive Dashboards',
      description: 'Visualize your category breakdowns and daily emissions trends compared against local national averages through beautiful charts.',
      icon: BarChart3,
    },
    {
      title: 'Actionable Reduction Goals',
      description: 'Set custom carbon saving targets, track your progress relative to prior periods, and steadily decrease your ecological footprint.',
      icon: Target,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-slate-800 bg-[#0B0F19]/50 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-emerald-400">
            <Leaf className="h-6 w-6" />
            <span>EcoTrack</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-semibold text-slate-300 hover:text-white transition"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative py-20 lg:py-28 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute top-10 right-10 w-[300px] h-[300px] bg-sky-500/5 rounded-full blur-[100px] pointer-events-none" />

          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
              <Leaf className="h-3 w-3" />
              Empowering Climate Action
            </span>
            <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-3xl mx-auto leading-[1.15]">
              Track, Analyze, and{' '}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                Reduce Your Carbon
              </span>{' '}
              Impact
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
              EcoTrack is a modern carbon footprint tracker that helps you log daily activities, calculate verified CO2e emissions, and work towards a net-zero future.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link
                href="/signup"
                className="rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950 hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20"
              >
                Start Free Tracking
              </Link>
              <Link
                href="/login"
                className="rounded-lg border border-slate-700 bg-slate-900/50 px-6 py-3 font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                Sign In to Dashboard
              </Link>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-16 border-t border-slate-900 bg-slate-950/20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">Full-Spectrum Activity Categories</h2>
              <p className="mt-3 text-slate-400">Log granular items in four core areas that drive individual global emissions.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((cat, i) => {
                const Icon = cat.icon;
                return (
                  <div
                    key={i}
                    className="rounded-2xl border border-slate-800 bg-[#111827]/40 p-6 flex flex-col gap-4"
                  >
                    <div className={`p-3 rounded-xl border w-fit ${cat.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold text-white">{cat.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{cat.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 border-t border-slate-900">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">Designed for Clarity and Change</h2>
              <p className="mt-3 text-slate-400">Everything you need to visualize, plan, and execute carbon offsets and life adjustments.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {features.map((feat, i) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={i}
                    className="rounded-2xl border border-slate-800/60 bg-[#111827]/20 p-8 flex flex-col gap-4 relative overflow-hidden"
                  >
                    <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 w-fit">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold text-white">{feat.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{feat.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-8 bg-[#0B0F19]/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} EcoTrack Carbon Footprint Tracker. Seed data sourced from EPA & DEFRA averages.</p>
        </div>
      </footer>
    </div>
  );
}
