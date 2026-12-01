'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Leaf, LogOut, User, LogIn } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { data: session } = useSession();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-800 bg-[#0B0F19]/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-emerald-400">
              <Leaf className="h-6 w-6 text-emerald-400 animate-pulse" />
              <span>EcoTrack</span>
            </Link>
          </div>

          {/* User Section */}
          <div className="flex items-center gap-4">
            {session ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800 hover:text-white"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  <span className="max-w-[100px] truncate">{session.user?.name || session.user?.email}</span>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-lg border border-slate-800 bg-[#111827] p-1 shadow-lg ring-1 ring-black/5 focus:outline-none">
                    <div className="px-3 py-2 text-xs text-slate-400 border-b border-slate-800">
                      Signed in as <span className="font-semibold block truncate text-slate-200">{session.user?.email}</span>
                    </div>
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        signOut({ callbackUrl: '/' });
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 text-sm font-medium text-slate-300 transition hover:text-emerald-400"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign in</span>
                </Link>
                <Link
                  href="/signup"
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
