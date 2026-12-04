'use client';

import { useState, useMemo } from 'react';
import { Search, Printer, Plus, ChevronLeft, ChevronRight } from 'lucide-react';

export default function CrudTableCard({
  data = [],
  columns = [],
  searchKeys = [],
  searchPlaceholder = 'Search...',
  addLabel = 'Add New',
  onAddClick,
  itemLabel = 'entries',
  emptyMessage = 'No records found.',
  toolbarExtra = null,
}) {
  const [search, setSearch] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter rows based on searchKeys
  const filteredData = useMemo(() => {
    if (!search.trim()) return data;
    const query = search.toLowerCase();
    return data.filter((row) =>
      searchKeys.some((key) =>
        String(row[key] ?? '')
          .toLowerCase()
          .includes(query)
      )
    );
  }, [data, search, searchKeys]);

  // Pagination calculations
  const totalItems = filteredData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  const showingFrom = totalItems === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + rowsPerPage, totalItems);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleRowsChange = (e) => {
    setRowsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Top Action Bar: Search Left | Print + Add Right */}
      {toolbarExtra}
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        {/* Search Input */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={handleSearchChange}
            placeholder={searchPlaceholder}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
          />
        </div>

        {/* Right Buttons: Print + Add */}
        <div className="flex items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#FFC85C] px-4 py-2 text-sm font-semibold text-[#16115E] shadow-xs transition hover:bg-[#f5bc49] sm:flex-initial"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>

          <button
            type="button"
            onClick={onAddClick}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#FF653F] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#e5532f] sm:flex-initial"
          >
            <Plus className="h-4 w-4" />
            {addLabel}
          </button>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`whitespace-nowrap px-6 py-3.5 ${
                    col.align === 'center'
                      ? 'text-center'
                      : col.align === 'right'
                      ? 'text-right'
                      : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-12 text-center text-sm text-slate-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr
                  key={row.id ?? idx}
                  className="transition hover:bg-[#3730AA]/[0.02]"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`whitespace-nowrap px-6 py-3.5 ${
                        col.align === 'center'
                          ? 'text-center'
                          : col.align === 'right'
                          ? 'text-right'
                          : 'text-left'
                      }`}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Footer: Showing X to Y of Z + ROWS Selector */}
      <div className="flex flex-col gap-3 border-t border-slate-100 px-6 py-3.5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            Showing <strong className="font-semibold text-[#16115E]">{showingFrom}</strong> to{' '}
            <strong className="font-semibold text-[#16115E]">{showingTo}</strong> of{' '}
            <strong className="font-semibold text-[#16115E]">{totalItems}</strong> {itemLabel}
          </span>

          <div className="flex items-center gap-2">
            <span className="font-semibold uppercase tracking-wider text-slate-400">
              ROWS:
            </span>
            <select
              value={rowsPerPage}
              onChange={handleRowsChange}
              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-[#16115E] focus:border-[#3730AA] focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

{/* Numbered Page Controls */}
        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            {safePage > 1 && (
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#16115E] transition hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition ${
                  safePage === page
                    ? 'bg-[#FF653F] text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-[#16115E] hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}

            {safePage < totalPages && (
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#16115E] transition hover:bg-slate-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}