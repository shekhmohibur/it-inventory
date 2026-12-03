'use client';

import { Search, Bell, Menu } from 'lucide-react';

export default function Topbar({ title = 'Overview', onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      {/* Left: Hamburger (Mobile) + Page Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="rounded-lg p-2 text-[#16115E] transition hover:bg-[#3730AA]/10 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <span className="hidden h-6 w-1.5 rounded-full bg-[#FF653F] sm:block" />
        <h1 className="truncate text-base font-bold text-[#16115E] sm:text-lg">
          {title}
        </h1>
      </div>

      {/* Right: Responsive Search + Notifications + Avatar */}
      <div className="flex items-center gap-2 sm:gap-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3730AA]" />
          <input
            type="text"
            placeholder="Search tag or serial..."
            className="w-48 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15 lg:w-64"
          />
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-[#16115E] transition hover:bg-[#3730AA]/10"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#FF653F]" />
        </button>

        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#16115E] text-xs font-bold text-[#FFC85C] ring-2 ring-[#FFC85C] sm:h-9 sm:w-9">
          IT
        </div>
      </div>
    </header>
  );
}