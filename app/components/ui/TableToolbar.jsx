'use client';

import { Search, Plus } from 'lucide-react';

export default function TableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  addLabel = 'Add New',
  onAddClick,
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      {/* Left: Search Box */}
      <div className="relative w-full sm:max-w-xs">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3730AA]" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
        />
      </div>

      {/* Right: Add Button */}
      <button
        type="button"
        onClick={onAddClick}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FF653F] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e5532f] sm:w-auto"
      >
        <Plus className="h-4 w-4" />
        {addLabel}
      </button>
    </div>
  );
}