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
  Monitor,
  User,
  Zap,
  Calendar,
  ShieldCheck,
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
  scrapped: 'bg-rose-50 text-rose-600 ring-1 ring-rose-300',
};

const statusLabels = {
  running: 'Running',
  standby: 'Standby',
  in_repair: 'In Repair',
  damaged: 'Damaged',
  retired: 'Retired',
  scrapped: 'Scrapped',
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
    text: isExpired ? `Expired (${formatted})` : formatted,
    expired: isExpired,
    hasWarranty: true,
  };
}

export default function UpsManager({
  initialData,
  logsByUps,
  docCounts,
  filtersData,
}) {
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  // Instant Filter State
  const [search, setSearch] = useState('');
  const [brandId, setBrandId] = useState('');
  const [modelId, setModelId] = useState('');
  const [upsType, setUpsType] = useState('');
  const [capacity, setCapacity] = useState('');
  const [status, setStatus] = useState('');

  // Pagination
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [currentPage, setCurrentPage] = useState(1);

  // Modals
  const [stickerTarget, setStickerTarget] = useState(null);
  const [showBulkStickers, setShowBulkStickers] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const uniqueCapacities = useMemo(() => {
    const set = new Set(
      initialData.map((u) => u.upsCapacity).filter(Boolean)
    );
    return Array.from(set);
  }, [initialData]);

  const filteredUps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialData.filter((u) => {
      if (brandId && String(u.brandId) !== String(brandId)) return false;
      if (modelId && String(u.modelId) !== String(modelId)) return false;
      if (upsType && u.upsType !== upsType) return false;
      if (capacity && u.upsCapacity !== capacity) return false;
      if (status && u.status !== status) return false;

      if (!q) return true;
      return [
        u.upsTag,
        u.upsName,
        u.brandName,
        u.modelName,
        u.upsCapacity,
        u.computerTag,
        u.computerName,
        u.employeeName,
        u.sectionName,
      ].some((v) => String(v ?? '').toLowerCase().includes(q));
    });
  }, [initialData, search, brandId, modelId, upsType, capacity, status]);

  // Pagination
  const totalItems = filteredUps.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const paginatedRows = filteredUps.slice(startIndex, startIndex + rowsPerPage);
  const showingFrom = totalItems === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + rowsPerPage, totalItems);

  const copyText = (val, label) => {
    if (!val) return;
    navigator.clipboard?.writeText(val);
    toast.success('Copied', `${label} (${val}) copied to clipboard.`);
  };

  const handleExportExcel = () => {
    const headers = [
      'UPS Tag',
      'UPS Name',
      'Assigned PC Tag',
      'Assigned PC Name',
      'Employee',
      'Section',
      'Brand',
      'Model',
      'Type',
      'Capacity',
      'Purchase Date',
      'Warranty Days',
      'Status',
    ];
    const rows = [
      headers.join(','),
      ...filteredUps.map((u) =>
        [
          u.upsTag,
          u.upsName,
          u.computerTag || 'Unassigned',
          u.computerName,
          u.employeeName,
          u.sectionName,
          u.brandName,
          u.modelName,
          u.upsType,
          u.upsCapacity,
          u.purchaseDate,
          u.warrantyDays,
          u.status,
        ]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ups-inventory-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Export Complete', 'UPS inventory exported for Excel.');
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteUps(deleteTarget.id);
      toast.success('UPS Deleted', `${deleteTarget.upsTag} was removed.`);
      setDeleteTarget(null);
    });
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Single-Row Filter + Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-4 print:hidden">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[165px] flex-1 sm:max-w-[205px]">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search tags, names..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:outline-none"
            />
          </div>

          <select
            value={brandId}
            onChange={(e) => {
              setBrandId(e.target.value);
              setCurrentPage(1);
            }}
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
            value={modelId}
            onChange={(e) => {
              setModelId(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Models</option>
            {filtersData.models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            value={upsType}
            onChange={(e) => {
              setUpsType(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Types</option>
            <option value="Offline">Offline</option>
            <option value="Online">Online</option>
            <option value="Line-Interactive">Line-Interactive</option>
            <option value="Industrial / Rackmount">Industrial / Rackmount</option>
            <option value="IPS / Inverter">IPS / Inverter</option>
          </select>

          <select
            value={capacity}
            onChange={(e) => {
              setCapacity(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Capacities</option>
            {uniqueCapacities.map((cap) => (
              <option key={cap} value={cap}>
                {cap}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="running">Running</option>
            <option value="standby">Standby</option>
            <option value="in_repair">In Repair</option>
            <option value="damaged">Damaged</option>
            <option value="retired">Retired</option>
            <option value="scrapped">Scrapped</option>
          </select>
        </div>

        {/* Right Utility Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-700"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export Excel
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFC85C] px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-[#f5bc48]"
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
            href="/inventory/ups/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF653F] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#e5532f]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add UPS
          </Link>
        </div>
      </div>

      {/* UPS Inventory Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] lg:min-w-0 text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="w-10 px-3 py-3 text-center">#</th>
              <th className="px-3 py-3">ASSET INFO</th>
              <th className="px-3 py-3">ASSIGNMENT</th>
              <th className="px-3 py-3">BRAND &amp; MODEL</th>
              <th className="px-3 py-3 text-center">TYPE</th>
              <th className="px-3 py-3 text-center">CAPACITY</th>
              <th className="px-3 py-3">PURCHASE &amp; WARRANTY</th>
              <th className="px-3 py-3">LIFECYCLE LOGS</th>
              <th className="px-3 py-3 text-center">STATUS</th>
              <th className="px-3 py-3 text-right print:hidden">ACTIONS</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {paginatedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="px-6 py-12 text-center text-sm text-slate-400"
                >
                  No UPS units found. Click &apos;+ Add UPS&apos; to register a power backup unit.
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, index) => {
                const warranty = getWarrantyInfo(
                  row.purchaseDate,
                  row.warrantyDays
                );
                const rowLogs = logsByUps[row.id] || [];
                const totalDocs = docCounts[row.id] || 0;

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
                          href={`/inventory/ups/${row.id}`}
                          className="text-sm font-extrabold text-[#16115E] hover:text-[#3730AA] hover:underline"
                        >
                          {row.upsTag}
                        </Link>
                        <button
                          type="button"
                          onClick={() => copyText(row.upsTag, 'UPS Tag')}
                          className="text-slate-400 hover:text-[#3730AA]"
                          title="Copy UPS Tag"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        Name: {row.upsName}
                      </div>
                    </td>

                    {/* ASSIGNMENT */}
                    <td className="px-3 py-3 leading-snug">
                      {row.computerTag ? (
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1 font-bold text-[#16115E]">
                            <Monitor className="h-3 w-3 text-[#3730AA]" />
                            <span>{row.computerTag}</span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Name: {row.computerName}
                          </div>
                          {row.employeeName && (
                            <span className="inline-flex items-center gap-1 rounded border border-[#3730AA]/20 bg-[#3730AA]/5 px-2 py-0.5 text-[10px] font-bold uppercase text-[#3730AA]">
                              <User className="h-2.5 w-2.5" />
                              {row.employeeName}
                            </span>
                          )}
                        </div>
                      ) : row.sectionName ? (
                        <div className="text-[11px] font-semibold text-slate-600">
                          {row.sectionName}
                        </div>
                      ) : (
                        <span className="inline-block rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-400">
                          Unassigned
                        </span>
                      )}
                    </td>

                    {/* BRAND & MODEL */}
                    <td className="px-3 py-3 leading-snug text-[11px]">
                      <div className="font-bold text-[#16115E]">
                        Brand - {row.brandName || 'N/A'}
                      </div>
                      <div className="text-slate-500">
                        Model - {row.modelName || 'N/A'}
                      </div>
                    </td>

                    {/* TYPE */}
                    <td className="px-3 py-3 text-center">
                      <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-[#16115E]">
                        {row.upsType || 'Offline'}
                      </span>
                    </td>

                    {/* CAPACITY */}
                    <td className="px-3 py-3 text-center">
                      {row.upsCapacity ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#3730AA]/20 bg-[#3730AA]/10 px-2.5 py-1 text-[11px] font-extrabold text-[#3730AA]">
                          <Zap className="h-3 w-3" />
                          {row.upsCapacity}
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    {/* PURCHASE & WARRANTY */}
                    <td className="px-3 py-3 leading-snug text-[11px]">
                      <div className="flex items-center gap-1 text-slate-500">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        <span>Install Date:</span>
                        <strong className="font-semibold text-[#16115E]">
                          {formatDate(row.purchaseDate)}
                        </strong>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 text-slate-500">
                        <ShieldCheck className="h-3 w-3 text-slate-400" />
                        <span>Warranty:</span>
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

                    {/* LIFECYCLE LOGS */}
                    <td className="px-3 py-3 text-[11px]">
                      {rowLogs.length === 0 && totalDocs === 0 ? (
                        <span className="italic text-slate-400">
                          No maintenance or docs recorded.
                        </span>
                      ) : (
                        <div className="font-semibold text-[#16115E]">
                          {rowLogs.length} Maintenance • {totalDocs} Doc(s)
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
                          href={`/inventory/ups/${row.id}`}
                          title="Open Audit Dashboard"
                          className="rounded p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
                        >
                          <Shield className="h-3.5 w-3.5" />
                        </Link>

                        <Link
                          href={`/inventory/ups/${row.id}/edit`}
                          title="Edit UPS"
                          className="rounded p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
                        >
                          <SquarePen className="h-3.5 w-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(row)}
                          title="Delete UPS"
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
            UPS units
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

      {/* Single UPS Sticker Modal */}
      <Modal
        isOpen={Boolean(stickerTarget)}
        onClose={() => setStickerTarget(null)}
        title="Printable UPS Asset Sticker"
      >
        {stickerTarget && (
          <div className="space-y-4 text-center">
            <div className="mx-auto max-w-xs rounded-xl border-2 border-dashed border-[#3730AA] bg-slate-50 p-5">
              <div className="text-[11px] font-bold uppercase text-[#3730AA]">
                {stickerTarget.brandName || 'UPS Backup'} •{' '}
                {stickerTarget.upsCapacity || ''}
              </div>
              <div className="mt-1 font-mono text-xl font-black text-[#16115E]">
                {stickerTarget.upsTag}
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-600">
                {stickerTarget.upsName} ({stickerTarget.upsType})
              </div>
              <div className="mt-2 border-t border-slate-200 pt-2 text-[11px] text-slate-500">
                {stickerTarget.computerTag
                  ? `PC: ${stickerTarget.computerTag}`
                  : 'Unassigned'}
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
        title="UPS Asset Tag Stickers"
        maxWidth="max-w-2xl"
      >
        <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
          {filteredUps.map((u) => (
            <div
              key={u.id}
              className="rounded-lg border border-dashed border-[#3730AA]/40 bg-slate-50 p-3 text-center"
            >
              <div className="text-[10px] font-bold uppercase text-[#3730AA]">
                {u.upsCapacity || 'UPS'} • {u.upsType}
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold text-[#16115E]">
                {u.upsTag}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-slate-500">
                {u.computerTag || u.upsName}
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
        title="Delete UPS Asset"
        message={`Are you sure you want to delete "${deleteTarget?.upsTag}" (${deleteTarget?.upsName})?`}
      />
    </div>
  );
}