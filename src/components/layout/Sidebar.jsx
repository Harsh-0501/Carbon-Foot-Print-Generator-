'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ClipboardList, Target } from 'lucide-react';
import clsx from 'clsx';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Activities',
      href: '/activities',
      icon: ClipboardList,
    },
    {
      name: 'Goals',
      href: '/goals',
      icon: Target,
    },
  ];

  return (
    <aside className="w-full border-b border-slate-800 bg-[#0F172A] md:w-64 md:border-b-0 md:border-r md:h-[calc(100vh-4rem)]">
      <div className="flex h-full flex-col px-3 py-4 md:px-4">
        {/* Navigation Items */}
        <nav className="flex flex-row space-x-2 md:flex-col md:space-x-0 md:space-y-1.5 overflow-x-auto md:overflow-visible">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition duration-200 whitespace-nowrap',
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 border border-transparent'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer/Context in sidebar */}
        <div className="hidden md:mt-auto md:block rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-500">
          <p className="font-semibold text-slate-400 mb-1">About Carbon Tracker</p>
          <p className="leading-relaxed">
            Record transport, energy, food, and shopping habits to analyze your carbon impact and reach net-zero goals.
          </p>
        </div>
      </div>
    </aside>
  );
}
