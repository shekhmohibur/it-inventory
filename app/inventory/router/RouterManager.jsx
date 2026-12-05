'use client';

import { useState, useTransition, useMemo } from 'react';
import Link from 'next/link';
import {
  Copy,
  Wifi,
  KeyRound,
  Printer,
  Shield,
  SquarePen,
  Trash2,
  Tag,
  Plus,
  Search,
  Network,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
} from 'lucide-react';
import Modal from '@/app/components/ui/Modal';
import ConfirmModal from '@/app/components/ui/ConfirmModal';
import { useToast } from '@/app/components/ui/ToastProvider';
import { deleteRouter } from '@/app/actions/routerActions';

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
    return { text: 'No warranty', expired: false, hasWarranty: false };
  }
  const start = new Date(`${purchaseDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) {
    return { text: 'No warranty', expired: false, hasWarranty: false };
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

export default function RouterManager({ initialData, filtersData }) {
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  // Draft Filter Inputs
  const [searchInput, setSearchInput] = useState('');
  const [companyInput, setCompanyInput] = useState('');
  const [deptInput, setDeptInput] = useState('');
  const [sectionInput, setSectionInput] = useState('');
  const [brandInput, setBrandInput] = useState('');
  const [typeInput, setTypeInput] = useState('');
  const [statusInput, setStatusInput] = useState('');

  // Applied Filters (triggered by Apply button or instant change)
  const [applied, setApplied] = useState({
    search: '',
    companyId: '',
    departmentId: '',
    sectionId: '',
    brandId: '',
    routerType: '',
    status: '',
  });

  // Pagination
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [currentPage, setCurrentPage] = useState(1);

  // Modals
  const [credTarget, setCredTarget] = useState(null);
  const [showSecrets, setShowSecrets] = useState(false);
  const [stickerTarget, setStickerTarget] = useState(null);
  const [showTagList, setShowTagList] = useState(false);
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

  const filteredRouters = useMemo(() => {
    const q = applied.search.trim().toLowerCase();
    return initialData.filter((r) => {
      if (applied.companyId && String(r.companyId) !== String(applied.companyId))
        return false;
      if (
        applied.departmentId &&
        String(r.departmentId) !== String(applied.departmentId)
      )
        return false;
      if (applied.sectionId && String(r.sectionId) !== String(applied.sectionId))
        return false;
      if (applied.brandId && String(r.brandId) !== String(applied.brandId))
        return false;
      if (applied.routerType && r.routerType !== applied.routerType)
        return false;
      if (applied.status && r.status !== applied.status) return false;

      if (!q) return true;
      return [
        r.routerTag,
        r.routerName,
        r.routerIpAddress,
        r.routingIpAddress,
        r.routerMacAddress,
        r.wifiName,
        r.companyName,
        r.departmentName,
        r.sectionName,
        r.brandName,
        r.modelName,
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
      routerType: typeInput,
      status: statusInput,
    });
    setCurrentPage(1);
  };

  // Pagination calculation
  const totalItems = filteredRouters.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const paginatedRows = filteredRouters.slice(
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
      await deleteRouter(deleteTarget.id);
      toast.success('Router Deleted', `${deleteTarget.routerTag} was removed.`);
      setDeleteTarget(null);
    });
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Top Filter & Utility Bar */}
      <div className="space-y-2.5 border-b border-slate-100 p-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Left: Search + Dropdowns */}
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-[180px] flex-1 sm:max-w-[220px]">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setApplied((prev) => ({ ...prev, search: e.target.value }));
                  setCurrentPage(1);
                }}
                placeholder="Search tags, IPs, MACs, SSID..."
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
              <option value="Wireless Router">Wireless Router</option>
              <option value="Access Point">Access Point</option>
              <option value="Core Router">Core Router</option>
              <option value="Mesh Node">Mesh Node</option>
              <option value="Load Balancer">Load Balancer</option>
              <option value="Firewall / Gateway">Firewall / Gateway</option>
              <option value="Pocket / LTE Router">Pocket / LTE Router</option>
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

          {/* Right: Tag List, Print, + Add Router */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTagList(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] transition hover:bg-slate-50"
            >
              <Tag className="h-3.5 w-3.5 text-[#3730AA]" />
              Tag List
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFC85C] px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-[#f5bc48]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>

            <Link
              href="/inventory/router/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF653F] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#e5532f]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Router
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

      {/* Router Inventory Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] lg:min-w-0 text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="w-10 px-3 py-3 text-center">#</th>
              <th className="px-3 py-3">ASSET INFO</th>
              <th className="px-3 py-3">ASSIGNMENT</th>
              <th className="px-3 py-3">HARDWARE</th>
              <th className="px-3 py-3">CREDENTIALS & WIFI</th>
              <th className="px-3 py-3">NETWORK</th>
              <th className="px-3 py-3">LIFECYCLE & REMARKS</th>
              <th className="px-3 py-3 text-center">STATUS</th>
              <th className="px-3 py-3 text-right print:hidden">ACTIONS</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {paginatedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-6 py-12 text-center text-sm text-slate-400"
                >
                  No routers found. Click &apos;+ Add Router&apos; to register a network device.
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, index) => {
                const warranty = getWarrantyInfo(
                  row.purchaseDate,
                  row.warrantyDays
                );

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
                        href={`/inventory/router/${row.id}`}
                        className="text-sm font-extrabold text-[#3730AA] hover:underline"
                        >
                        {row.routerTag}
                        </Link>
                        <button
                          type="button"
                          onClick={() => copyText(row.routerTag, 'Router Tag')}
                          className="text-slate-400 hover:text-[#3730AA]"
                          title="Copy Router Tag"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        Device Name:{' '}
                        <strong className="font-semibold text-[#16115E]">
                          {row.routerName}
                        </strong>
                      </div>
                    </td>

                    {/* ASSIGNMENT */}
                    <td className="px-3 py-3 leading-snug">
                      <div className="font-bold text-[#16115E]">
                        {row.companyName}
                      </div>
                      <div className="text-[11px] text-slate-600">
                        {row.departmentName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {row.sectionName}
                      </div>
                    </td>

                    {/* HARDWARE */}
                    <td className="px-3 py-3 leading-snug text-[11px]">
                      <div>
                        <span className="text-slate-500">Brand: </span>
                        <strong className="font-bold text-[#16115E]">
                          {row.brandName || 'N/A'}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Model: </span>
                        <span className="font-medium text-slate-700">
                          {row.modelName || 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Type: </span>
                        <strong className="font-semibold text-[#16115E]">
                          {row.routerType || 'N/A'}
                        </strong>
                      </div>
                    </td>

                    {/* CREDENTIALS & WIFI */}
                    <td className="px-3 py-3">
                      <div className="flex flex-col items-start gap-1.5">
                        {row.wifiName ? (
                          <button
                            type="button"
                            onClick={() => copyText(row.wifiName, 'WiFi SSID')}
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-[#16115E] transition hover:border-[#3730AA]/40 hover:bg-[#3730AA]/5"
                          >
                            <Wifi className="h-3 w-3 text-sky-600" />
                            <span>{row.wifiName}</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            No SSID
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setShowSecrets(false);
                            setCredTarget(row);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#3730AA]/25 bg-[#3730AA]/10 px-2.5 py-1 text-[11px] font-bold text-[#3730AA] transition hover:bg-[#3730AA] hover:text-white"
                        >
                          <KeyRound className="h-3 w-3" />
                          <span>Credentials</span>
                        </button>
                      </div>
                    </td>

                    {/* NETWORK */}
                    <td className="px-3 py-3 leading-relaxed text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <Network className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="font-mono font-bold text-[#16115E]">
                          {row.routerIpAddress || '-'}
                        </span>
                        {row.routerIpAddress && (
                          <button
                            type="button"
                            onClick={() =>
                              copyText(row.routerIpAddress, 'Router IP')
                            }
                            className="text-slate-400 hover:text-[#3730AA]"
                            title="Copy IP"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-500">MAC:</span>
                        <span className="font-mono text-slate-700">
                          {row.routerMacAddress}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(row.routerMacAddress, 'MAC Address')
                          }
                          className="text-slate-400 hover:text-[#3730AA]"
                          title="Copy MAC"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>

                      {row.routingIpAddress && (
                        <div className="text-[10px] text-slate-400">
                          Gateway:{' '}
                          <span className="font-mono text-slate-600">
                            {row.routingIpAddress}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* LIFECYCLE & REMARKS */}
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
                            warranty.expired
                              ? 'text-[#FF653F]'
                              : warranty.hasWarranty
                              ? 'text-emerald-600'
                              : 'text-slate-400'
                          }`}
                        >
                          {warranty.text}
                        </strong>
                      </div>
                      <div className="pt-1 text-slate-500">
                        Inv:{' '}
                        <span className="font-medium text-slate-700">
                          {row.purchaseInvoiceNo || 'N/A'}
                        </span>
                      </div>
                      {row.remarks && (
                        <div className="mt-0.5 max-w-[190px] truncate text-[10px] italic text-slate-400">
                          {row.remarks}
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

                        <button
                          type="button"
                          onClick={() => {
                            setShowSecrets(false);
                            setCredTarget(row);
                          }}
                          title="View WiFi & Admin Credentials"
                          className="rounded p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
                        >
                          <Shield className="h-3.5 w-3.5" />
                        </button>

                        <Link
                          href={`/inventory/router/${row.id}/edit`}
                          title="Edit Router"
                          className="rounded p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
                        >
                          <SquarePen className="h-3.5 w-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(row)}
                          title="Delete Router"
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
            routers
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

      {/* Credentials & WiFi Modal */}
      <Modal
        isOpen={Boolean(credTarget)}
        onClose={() => setCredTarget(null)}
        title={`Router Credentials — ${credTarget?.routerTag || ''}`}
      >
        {credTarget && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="rounded bg-[#FF653F]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FF653F]">
                Restricted Access
              </span>
              <button
                type="button"
                onClick={() => setShowSecrets((s) => !s)}
                className="inline-flex items-center gap-1 font-semibold text-[#3730AA] hover:underline"
              >
                {showSecrets ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Hide Passwords
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Show Passwords
                  </>
                )}
              </button>
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-3.5">
              <div className="flex items-center justify-between py-2.5">
                <span className="font-semibold text-slate-500">WiFi SSID</span>
                <span className="font-bold text-[#16115E]">
                  {credTarget.wifiName || 'Not Configured'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="font-semibold text-slate-500">
                  WiFi Password
                </span>
                <span className="font-mono font-bold text-[#16115E]">
                  {credTarget.wifiPassword
                    ? showSecrets
                      ? credTarget.wifiPassword
                      : '••••••••'
                    : 'Not Set'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="font-semibold text-slate-500">
                  Admin Username
                </span>
                <span className="font-mono font-bold text-[#16115E]">
                  {credTarget.adminUsername || 'Not Set'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="font-semibold text-slate-500">
                  Admin Password
                </span>
                <span className="font-mono font-bold text-[#FF653F]">
                  {credTarget.adminPassword
                    ? showSecrets
                      ? credTarget.adminPassword
                      : '••••••••'
                    : 'Not Set'}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Single Router Sticker Modal */}
      <Modal
        isOpen={Boolean(stickerTarget)}
        onClose={() => setStickerTarget(null)}
        title="Printable Router Sticker"
      >
        {stickerTarget && (
          <div className="space-y-4 text-center">
            <div className="mx-auto max-w-xs rounded-xl border-2 border-dashed border-[#3730AA] bg-slate-50 p-5">
              <div className="text-[11px] font-bold uppercase text-[#3730AA]">
                {stickerTarget.companyName}
              </div>
              <div className="mt-1 font-mono text-xl font-black text-[#16115E]">
                {stickerTarget.routerTag}
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-600">
                {stickerTarget.routerName} • {stickerTarget.routerType}
              </div>
              <div className="mt-2 border-t border-slate-200 pt-2 font-mono text-[11px] text-slate-500">
                IP: {stickerTarget.routerIpAddress || 'N/A'} | SSID:{' '}
                {stickerTarget.wifiName || 'N/A'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3730AA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16115E]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Sticker
            </button>
          </div>
        )}
      </Modal>

      {/* Bulk Tag List Modal */}
      <Modal
        isOpen={showTagList}
        onClose={() => setShowTagList(false)}
        title="Router Asset Tag List"
        maxWidth="max-w-2xl"
      >
        <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
          {filteredRouters.map((r) => (
            <div
              key={r.id}
              className="rounded-lg border border-dashed border-[#3730AA]/40 bg-slate-50 p-3 text-center"
            >
              <div className="text-[10px] font-bold uppercase text-[#3730AA]">
                {r.companyName}
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold text-[#16115E]">
                {r.routerTag}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-slate-500">
                {r.sectionName}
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
        title="Delete Router Asset"
        message={`Are you sure you want to delete "${deleteTarget?.routerTag}" (${deleteTarget?.routerName})?`}
      />
    </div>
  );
}