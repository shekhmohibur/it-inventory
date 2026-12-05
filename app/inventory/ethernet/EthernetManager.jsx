'use client';

import { useState, useTransition, useMemo } from 'react';
import Link from 'next/link';
import {
  Copy,
  Network,
  Printer,
  Tag,
  Plus,
  Search,
  SquarePen,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Modal from '@/app/components/ui/Modal';
import ConfirmModal from '@/app/components/ui/ConfirmModal';
import { useToast } from '@/app/components/ui/ToastProvider';
import { deleteEthernet } from '@/app/actions/ethernetActions';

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

export default function EthernetManager({ initialData, filtersData }) {
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  // Filter Inputs
  const [searchInput, setSearchInput] = useState('');
  const [companyInput, setCompanyInput] = useState('');
  const [deptInput, setDeptInput] = useState('');
  const [sectionInput, setSectionInput] = useState('');
  const [brandInput, setBrandInput] = useState('');
  const [typeInput, setTypeInput] = useState('');
  const [statusInput, setStatusInput] = useState('');

  // Applied Filters
  const [applied, setApplied] = useState({
    search: '',
    companyId: '',
    departmentId: '',
    sectionId: '',
    brandId: '',
    ethernetType: '',
    status: '',
  });

  // Pagination
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [currentPage, setCurrentPage] = useState(1);

  // Modals
  const [specTarget, setSpecTarget] = useState(null);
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

  const filteredSwitches = useMemo(() => {
    const q = applied.search.trim().toLowerCase();
    return initialData.filter((item) => {
      if (
        applied.companyId &&
        String(item.companyId) !== String(applied.companyId)
      )
        return false;
      if (
        applied.departmentId &&
        String(item.departmentId) !== String(applied.departmentId)
      )
        return false;
      if (
        applied.sectionId &&
        String(item.sectionId) !== String(applied.sectionId)
      )
        return false;
      if (applied.brandId && String(item.brandId) !== String(applied.brandId))
        return false;
      if (applied.ethernetType && item.ethernetType !== applied.ethernetType)
        return false;
      if (applied.status && item.status !== applied.status) return false;

      if (!q) return true;
      return [
        item.ethernetTag,
        item.ethernetName,
        item.brandName,
        item.modelName,
        item.ethernetType,
        item.companyName,
        item.departmentName,
        item.sectionName,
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
      ethernetType: typeInput,
      status: statusInput,
    });
    setCurrentPage(1);
  };

  // Pagination
  const totalItems = filteredSwitches.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const paginatedRows = filteredSwitches.slice(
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

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteEthernet(deleteTarget.id);
      toast.success('Switch Deleted', `${deleteTarget.ethernetTag} was removed.`);
      setDeleteTarget(null);
    });
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Top Filter & Utility Bar */}
      <div className="space-y-2.5 border-b border-slate-100 p-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Left: Search + 6 Dropdowns */}
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-[170px] flex-1 sm:max-w-[205px]">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setApplied((prev) => ({ ...prev, search: e.target.value }));
                  setCurrentPage(1);
                }}
                placeholder="Search tags, names, model..."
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
              value={typeInput}
              onChange={(e) => setTypeInput(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
            >
              <option value="">All Types</option>
              <option value="Network Switch">Network Switch</option>
              <option value="Network Switch PoE">Network Switch PoE</option>
              <option value="Managed Layer 2 Switch">
                Managed Layer 2 Switch
              </option>
              <option value="Managed Layer 3 Switch">
                Managed Layer 3 Switch
              </option>
              <option value="Core Fiber Switch">Core Fiber Switch</option>
              <option value="Unmanaged Desktop Switch">
                Unmanaged Desktop Switch
              </option>
              <option value="Media Converter / Hub">
                Media Converter / Hub
              </option>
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
          </div>

          {/* Right: Print, Bulk Stickers, + Add Switch */}
          <div className="flex items-center gap-2">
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
              href="/inventory/ethernet/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF653F] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#e5532f]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Switch
            </Link>
          </div>
        </div>

        {/* Apply Button Row */}
        <div>
          <button
            type="button"
            onClick={applyFilters}
            className="rounded-lg bg-[#16115E] px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#3730AA]"
          >
            Apply
          </button>
        </div>
      </div>

      {/* Ethernet / Switch Inventory Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] lg:min-w-0 text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="w-10 px-3 py-3 text-center">#</th>
              <th className="px-3 py-3">ASSET INFO</th>
              <th className="px-3 py-3">ASSIGNMENT</th>
              <th className="px-3 py-3">BRAND & MODEL</th>
              <th className="px-3 py-3 text-center">TYPE & PORTS</th>
              <th className="px-3 py-3">PURCHASE & WARRANTY</th>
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
                  No switches found. Click &apos;+ Add Switch&apos; to register a network switch.
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, index) => (
                <tr
                  key={row.id}
                  className="align-middle transition hover:bg-[#3730AA]/[0.02]"
                >
                  {/* # */}
                  <td className="px-3 py-3 text-center font-semibold text-slate-400">
                    {startIndex + index + 1}
                  </td>

                  {/* ASSET INFO */}
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#3730AA]/10 text-[#3730AA]">
                        <Network className="h-4 w-4" />
                      </div>
                      <div className="leading-snug">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-extrabold text-[#16115E]">
                            {row.ethernetTag}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyText(row.ethernetTag, 'Ethernet Tag')
                            }
                            className="text-slate-400 hover:text-[#3730AA]"
                            title="Copy Ethernet Tag"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Name: {row.ethernetName}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* ASSIGNMENT */}
                  <td className="px-3 py-3 leading-snug">
                    {row.companyName ? (
                      <>
                        <div className="text-xs text-slate-700">
                          <strong className="font-bold text-[#16115E]">
                            {row.companyName}
                          </strong>{' '}
                          <span className="text-slate-400">&gt;</span>{' '}
                          <span>{row.departmentName}</span>{' '}
                          <span className="text-slate-400">&gt;</span>
                        </div>
                        <div className="text-[11px] font-medium text-slate-600">
                          {row.sectionName}
                        </div>
                      </>
                    ) : (
                      <span className="italic text-slate-400">Unassigned</span>
                    )}
                  </td>

                  {/* BRAND & MODEL */}
                  <td className="px-3 py-3 leading-snug">
                    <div className="font-bold text-[#16115E]">
                      {row.brandName || 'N/A'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Model: {row.modelName || 'N/A'}
                    </div>
                  </td>

                  {/* TYPE & PORTS */}
                  <td className="px-3 py-3 text-center">
                    <div className="inline-flex flex-col items-center gap-1">
                      {row.ethernetType ? (
                        <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-[#16115E]">
                          {row.ethernetType}
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                      {row.ethernetPorts && (
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                          {row.ethernetPorts} PORTS
                        </span>
                      )}
                    </div>
                  </td>

                  {/* PURCHASE & WARRANTY */}
                  <td className="px-3 py-3 leading-snug text-[11px]">
                    <div>
                      <span className="text-slate-500">Install Date: </span>
                      <strong className="font-semibold text-[#16115E]">
                        {formatDate(row.purchaseDate)}
                      </strong>
                    </div>
                    <div className="border-b border-slate-100 pb-1">
                      <span className="text-slate-500">Warranty: </span>
                      <strong
                        className={`font-bold ${
                          Number(row.warrantyDays) > 0
                            ? 'text-[#FF653F]'
                            : 'text-slate-400'
                        }`}
                      >
                        {Number(row.warrantyDays) > 0
                          ? `${row.warrantyDays} Days`
                          : 'No warranty'}
                      </strong>
                    </div>
                    <div className="pt-1 text-slate-500">
                      Inv:{' '}
                      <span className="font-medium text-slate-700">
                        {row.purchaseInvoiceNo || 'N/A'}
                      </span>
                    </div>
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
                        onClick={() => setSpecTarget(row)}
                        title="Switch Port & Specs Overview"
                        className="rounded p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
                      >
                        <Network className="h-3.5 w-3.5" />
                      </button>

                      <Link
                        href={`/inventory/ethernet/${row.id}/edit`}
                        title="Edit Switch"
                        className="rounded p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
                      >
                        <SquarePen className="h-3.5 w-3.5" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(row)}
                        title="Delete Switch"
                        className="rounded p-1.5 text-slate-400 transition hover:bg-[#FF653F]/10 hover:text-[#FF653F]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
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
            switches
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

      {/* Switch Quick Specs Modal */}
      <Modal
        isOpen={Boolean(specTarget)}
        onClose={() => setSpecTarget(null)}
        title={`Switch Specifications — ${specTarget?.ethernetTag || ''}`}
      >
        {specTarget && (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="font-semibold text-slate-500">Switch Name</span>
              <span className="font-bold text-[#16115E]">
                {specTarget.ethernetName}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="font-semibold text-slate-500">Type & Ports</span>
              <span className="font-bold text-[#3730AA]">
                {specTarget.ethernetType || 'Switch'} (
                {specTarget.ethernetPorts || 0} Ports)
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="font-semibold text-slate-500">Brand / Model</span>
              <span className="font-bold text-[#16115E]">
                {specTarget.brandName || 'N/A'} — {specTarget.modelName || 'N/A'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="font-semibold text-slate-500">Remarks</span>
              <span className="text-slate-600">
                {specTarget.remarks || '-'}
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* Bulk Stickers Modal */}
      <Modal
        isOpen={showBulkStickers}
        onClose={() => setShowBulkStickers(false)}
        title="Switch Asset Tag Stickers"
        maxWidth="max-w-2xl"
      >
        <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
          {filteredSwitches.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-dashed border-[#3730AA]/40 bg-slate-50 p-3 text-center"
            >
              <div className="text-[10px] font-bold uppercase text-[#3730AA]">
                {item.companyName || 'Network Switch'}
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold text-[#16115E]">
                {item.ethernetTag}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-slate-500">
                {item.sectionName || item.ethernetName}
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
        title="Delete Switch Asset"
        message={`Are you sure you want to delete "${deleteTarget?.ethernetTag}" (${deleteTarget?.ethernetName})?`}
      />
    </div>
  );
}