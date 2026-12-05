'use client';

import { useState, useTransition, useMemo } from 'react';
import Link from 'next/link';
import {
  Copy,
  Printer,
  Shield,
  SquarePen,
  Trash2,
  Tag,
  Plus,
  Search,
  FileSpreadsheet,
  Users,
  Wrench,
  FileText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Modal from '@/app/components/ui/Modal';
import ConfirmModal from '@/app/components/ui/ConfirmModal';
import { useToast } from '@/app/components/ui/ToastProvider';


const statusBadges = {
  running: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-300',
  standby: 'bg-[#FFC85C]/30 text-[#16115E] ring-1 ring-[#FFC85C]',
  in_repair: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  damaged: 'bg-[#FF653F]/15 text-[#FF653F] ring-1 ring-[#FF653F]/30',
  retired: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
};

const statusLabels = {
  running: 'Running',
  standby: 'Standby',
  in_repair: 'In Repair',
  damaged: 'Damaged',
  retired: 'Retired',
};

function formatDate(dateStr) {
  if (!dateStr) return 'Unknown';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getWarrantyInfo(purchaseDate, warrantyDays) {
  if (!purchaseDate || !warrantyDays || Number(warrantyDays) <= 0) {
    return { text: 'No warranty', expired: true, hasWarranty: false };
  }
  const start = new Date(`${purchaseDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) {
    return { text: 'No warranty', expired: true, hasWarranty: false };
  }
  const expiry = new Date(start);
  expiry.setDate(expiry.getDate() + Number(warrantyDays));
  const isExpired = expiry < new Date();
  const formatted = expiry.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return {
    text: isExpired ? 'Expired' : formatted,
    expired: isExpired,
    hasWarranty: true,
  };
}

export default function MachineManager({
  initialData,
  logsByMachine,
  docCounts,
  filtersData,
}) {
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  // Filter Inputs
  const [searchInput, setSearchInput] = useState('');
  const [companyInput, setCompanyInput] = useState('');
  const [deptInput, setDeptInput] = useState('');
  const [sectionInput, setSectionInput] = useState('');
  const [brandInput, setBrandInput] = useState('');
  const [statusInput, setStatusInput] = useState('');

  // Applied Filters
  const [applied, setApplied] = useState({
    search: '',
    companyId: '',
    departmentId: '',
    sectionId: '',
    brandId: '',
    status: '',
  });

  // Pagination
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [currentPage, setCurrentPage] = useState(1);

  // Modals
  const [stickerTarget, setStickerTarget] = useState(null);
  const [showBulkStickers, setShowBulkStickers] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredDepts = useMemo(() => {
    if (!companyInput) return filtersData.departments;
    return filtersData.departments.filter(
      (d) => String(d.companyId) === String(companyInput)
    );
  }, [filtersData.departments, companyInput]);

  const filteredSections = useMemo(() => {
    return filtersData.sections.filter((s) => {
      if (companyInput && String(s.companyId) !== String(companyInput))
        return false;
      if (deptInput && String(s.departmentId) !== String(deptInput))
        return false;
      return true;
    });
  }, [filtersData.sections, companyInput, deptInput]);

  const filteredMachines = useMemo(() => {
    const q = applied.search.trim().toLowerCase();
    return initialData.filter((m) => {
      if (applied.companyId && String(m.companyId) !== String(applied.companyId))
        return false;
      if (
        applied.departmentId &&
        String(m.departmentId) !== String(applied.departmentId)
      )
        return false;
      if (applied.sectionId && String(m.sectionId) !== String(applied.sectionId))
        return false;
      if (applied.brandId && String(m.brandId) !== String(applied.brandId))
        return false;
      if (applied.status && m.status !== applied.status) return false;

      if (!q) return true;
      return [
        m.machineTag,
        m.machineName,
        m.serialNumber,
        m.ipAddress,
        m.location,
        m.brandName,
        m.modelName,
        m.companyName,
        m.departmentName,
        m.sectionName,
      ].some((v) => String(v ?? '').toLowerCase().includes(q));
    });
  }, [initialData, applied]);

  const applyFilters = () => {
    setApplied({
      search: searchInput,
      companyId: companyInput,
      departmentId: deptInput,
      sectionId: sectionInput,
      brandId: brandInput,
      status: statusInput,
    });
    setCurrentPage(1);
  };

  // Pagination
  const totalItems = filteredMachines.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const paginatedRows = filteredMachines.slice(
    startIndex,
    startIndex + rowsPerPage
  );
  const showingFrom = totalItems === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + rowsPerPage, totalItems);

  const copyText = (val, label) => {
    if (!val) return;
    navigator.clipboard?.writeText(val);
    toast.success('Copied', `${label} (${val}) copied to clipboard.`);
  };

  const handleExport = () => {
    const headers = [
      'Tag',
      'Name',
      'Company',
      'Department',
      'Section',
      'Location',
      'Brand',
      'Model',
      'Serial Number',
      'IP Address',
      'Type',
      'Gender',
      'Install Date',
      'Warranty Days',
      'Status',
    ];
    const rows = [
      headers.join(','),
      ...filteredMachines.map((m) =>
        [
          m.machineTag,
          m.machineName,
          m.companyName,
          m.departmentName,
          m.sectionName,
          m.location,
          m.brandName,
          m.modelName,
          m.serialNumber,
          m.ipAddress,
          m.machineType,
          m.gender,
          m.purchaseDate,
          m.warrantyDays,
          m.status,
        ]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `punch-machines-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Export Complete', 'Machine inventory exported to CSV.');
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteMachine(deleteTarget.id);
      toast.success('Machine Deleted', `${deleteTarget.machineTag} was removed.`);
      setDeleteTarget(null);
    });
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Single-Row Filter + Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-4 print:hidden">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[165px] flex-1 sm:max-w-[200px]">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setApplied((prev) => ({ ...prev, search: e.target.value }));
                setCurrentPage(1);
              }}
              placeholder="Search tags, names, IPs..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:outline-none"
            />
          </div>

          <select
            value={companyInput}
            onChange={(e) => {
              setCompanyInput(e.target.value);
              setDeptInput('');
              setSectionInput('');
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Companies</option>
            {filtersData.companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={deptInput}
            onChange={(e) => {
              setDeptInput(e.target.value);
              setSectionInput('');
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Departments</option>
            {filteredDepts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={sectionInput}
            onChange={(e) => setSectionInput(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Sections</option>
            {filteredSections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={brandInput}
            onChange={(e) => setBrandInput(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Brands</option>
            {filtersData.brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={statusInput}
            onChange={(e) => setStatusInput(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="running">Running</option>
            <option value="standby">Standby</option>
            <option value="in_repair">In Repair</option>
            <option value="damaged">Damaged</option>
            <option value="retired">Retired</option>
          </select>

          <button
            type="button"
            onClick={applyFilters}
            className="rounded-lg bg-[#16115E] px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#3730AA]"
          >
            Apply
          </button>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-700"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3730AA] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#16115E]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>

          <button
            type="button"
            onClick={() => setShowBulkStickers(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFC85C] px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-[#f5bc48]"
          >
            <Tag className="h-3.5 w-3.5" />
            Bulk Stickers
          </button>

          <Link
            href="/inventory/machine/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF653F] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#e5532f]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Machine
          </Link>
        </div>
      </div>

      {/* Machine Inventory Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] lg:min-w-0 text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="w-10 px-3 py-3 text-center">#</th>
              <th className="px-3 py-3">ASSET INFO</th>
              <th className="px-3 py-3">ASSIGNMENT</th>
              <th className="px-3 py-3">DEVICE DETAILS</th>
              <th className="px-3 py-3 text-center">TYPE</th>
              <th className="px-3 py-3">LIFECYCLE LOGS</th>
              <th className="px-3 py-3 text-center">STATUS</th>
              <th className="px-3 py-3 text-right print:hidden">ACTIONS</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {paginatedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-6 py-12 text-center text-sm text-slate-400"
                >
                  No punch machines found. Click &apos;+ Add Machine&apos; to register a device.
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, index) => {
                const warranty = getWarrantyInfo(
                  row.purchaseDate,
                  row.warrantyDays
                );
                const rowLogs = logsByMachine[row.id] || [];
                const totalDocs = docCounts[row.id] || 0;
                const latestLog = rowLogs[0];

                return (
                  <tr
                    key={row.id}
                    className="align-middle transition hover:bg-[#3730AA]/[0.02]"
                  >
                    {/* # */}
                    <td className="px-3 py-3 text-center font-semibold text-slate-400">
                      {startIndex + index + 1}
                    </td>

                    {/* ASSET INFO */}
                    <td className="px-3 py-3 leading-snug">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/inventory/machine/${row.id}`}
                          className="text-sm font-extrabold text-[#16115E] hover:text-[#3730AA] hover:underline"
                        >
                          {row.machineTag}
                        </Link>
                        <button
                          type="button"
                          onClick={() => copyText(row.machineTag, 'Machine Tag')}
                          className="text-slate-400 hover:text-[#3730AA]"
                          title="Copy Machine Tag"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Device Name:{' '}
                        <strong className="font-semibold text-[#16115E]">
                          {row.machineName}
                        </strong>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Install Date:{' '}
                        <span className="font-medium text-slate-700">
                          {formatDate(row.purchaseDate)}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Warranty:{' '}
                        <strong
                          className={`font-bold ${
                            warranty.expired
                              ? 'text-[#FF653F]'
                              : 'text-emerald-600'
                          }`}
                        >
                          {warranty.text}
                        </strong>
                      </div>
                    </td>

                    {/* ASSIGNMENT */}
                    <td className="px-3 py-3 leading-snug">
                      {row.companyName ? (
                        <>
                          <div className="font-bold text-[#16115E]">
                            {row.companyName}
                          </div>
                          <div className="text-[11px] text-slate-600">
                            {row.departmentName}
                          </div>
                          <div className="text-[11px] text-slate-600">
                            {row.sectionName}
                          </div>
                          {row.location && (
                            <div className="text-[11px] font-medium text-slate-500">
                              {row.location}
                            </div>
                          )}
                        </>
                      ) : (
                        <span className="italic text-slate-400">Unassigned</span>
                      )}
                    </td>

                    {/* DEVICE DETAILS */}
                    <td className="px-3 py-3 leading-snug text-[11px]">
                      <div className="font-bold text-[#16115E]">
                        Brand - {row.brandName || 'N/A'}
                      </div>
                      <div className="text-slate-600">
                        Device Model -{' '}
                        <span className="font-medium text-slate-800">
                          {row.modelName || 'N/A'}
                        </span>
                      </div>
                      <div className="text-slate-600">
                        Serial Number -{' '}
                        <span className="font-mono font-medium text-slate-800">
                          {row.serialNumber || 'N/A'}
                        </span>
                      </div>
                      <div className="text-slate-600">
                        IP Address -{' '}
                        <span className="font-mono font-bold text-[#16115E]">
                          {row.ipAddress || 'N/A'}
                        </span>
                      </div>
                    </td>

                    {/* TYPE */}
                    <td className="px-3 py-3 text-center">
                      <div className="inline-flex flex-col items-center gap-1.5">
                        <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-[#16115E]">
                          {row.machineType || 'Attendance'}
                        </span>
                        {row.gender && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#3730AA]/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#3730AA]">
                            <Users className="h-3 w-3" />
                            {row.gender}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* LIFECYCLE LOGS */}
                    <td className="max-w-[260px] px-3 py-3 leading-snug text-[11px]">
                      {rowLogs.length === 0 && totalDocs === 0 ? (
                        <span className="italic text-slate-400">
                          No maintenance or docs recorded.
                        </span>
                      ) : (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              LIFECYCLE
                            </span>
                            <div className="flex items-center gap-2 text-[11px] font-bold">
                              <span className="inline-flex items-center gap-0.5 text-[#3730AA]">
                                <Wrench className="h-3 w-3" />
                                {rowLogs.length}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-emerald-600">
                                <FileText className="h-3 w-3" />
                                {totalDocs}
                              </span>
                            </div>
                          </div>

                          {latestLog && (
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="truncate text-slate-700">
                                ▸ {latestLog.remarks || latestLog.actionType}
                              </span>
                              <span className="shrink-0 text-[10px] text-slate-400">
                                {formatDate(latestLog.logDate)}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    {/* STATUS */}
                    <td className="px-3 py-3 text-center">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-bold ${
                          statusBadges[row.status] || statusBadges.running
                        }`}
                      >
                        {statusLabels[row.status] || row.status}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-3 py-3 text-right print:hidden">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setStickerTarget(row)}
                          title="Print Asset Sticker"
                          className="rounded p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#16115E]"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>

                        <Link
                          href={`/inventory/machine/${row.id}`}
                          title="Audit & Lifecycle Trail"
                          className="rounded p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
                        >
                          <Shield className="h-3.5 w-3.5" />
                        </Link>

                        <Link
                          href={`/inventory/machine/${row.id}/edit`}
                          title="Edit Machine"
                          className="rounded p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
                        >
                          <SquarePen className="h-3.5 w-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(row)}
                          title="Delete Machine"
                          className="rounded p-1.5 text-slate-400 transition hover:bg-[#FF653F]/10 hover:text-[#FF653F]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex items-center gap-4">
          <span>
            Showing{' '}
            <strong className="font-semibold text-[#16115E]">
              {showingFrom}
            </strong>{' '}
            to{' '}
            <strong className="font-semibold text-[#16115E]">
              {showingTo}
            </strong>{' '}
            of{' '}
            <strong className="font-semibold text-[#16115E]">
              {totalItems}
            </strong>{' '}
            machines
          </span>

          <div className="flex items-center gap-2">
            <span className="font-semibold uppercase tracking-wider text-slate-400">
              ROWS:
            </span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-[#16115E] focus:border-[#3730AA] focus:outline-none"
            >
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            {safePage > 1 && (
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#16115E] hover:bg-slate-50"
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
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#16115E] hover:bg-slate-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Single Machine Sticker Modal */}
      <Modal
        isOpen={Boolean(stickerTarget)}
        onClose={() => setStickerTarget(null)}
        title="Printable Punch Machine Sticker"
      >
        {stickerTarget && (
          <div className="space-y-4 text-center">
            <div className="mx-auto max-w-xs rounded-xl border-2 border-dashed border-[#3730AA] bg-slate-50 p-5">
              <div className="text-[11px] font-bold uppercase text-[#3730AA]">
                {stickerTarget.companyName || 'Punch Machine'}
              </div>
              <div className="mt-1 font-mono text-xl font-black text-[#16115E]">
                {stickerTarget.machineTag}
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-600">
                {stickerTarget.machineName} • {stickerTarget.machineType}
              </div>
              <div className="mt-2 border-t border-slate-200 pt-2 font-mono text-[11px] text-slate-500">
                IP: {stickerTarget.ipAddress || 'N/A'} | SN:{' '}
                {stickerTarget.serialNumber || 'N/A'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#16115E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730AA]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Sticker
            </button>
          </div>
        )}
      </Modal>

      {/* Bulk Stickers Modal */}
      <Modal
        isOpen={showBulkStickers}
        onClose={() => setShowBulkStickers(false)}
        title="Punch Machine Asset Tag Stickers"
        maxWidth="max-w-2xl"
      >
        <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
          {filteredMachines.map((m) => (
            <div
              key={m.id}
              className="rounded-lg border border-dashed border-[#3730AA]/40 bg-slate-50 p-3 text-center"
            >
              <div className="text-[10px] font-bold uppercase text-[#3730AA]">
                {m.companyName || 'Punch Machine'}
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold text-[#16115E]">
                {m.machineTag}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-slate-500">
                {m.location || m.sectionName || m.machineName}
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        isPending={isPending}
        title="Delete Punch Machine"
        message={`Are you sure you want to delete "${deleteTarget?.machineTag}" (${deleteTarget?.machineName})?`}
      />
    </div>
  );
}