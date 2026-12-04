'use client';

import { useState, useTransition, useMemo } from 'react';
import Link from 'next/link';
import {
  Copy,
  Eye,
  EyeOff,
  SquarePen,
  Trash2,
  History,
  Tag,
  KeyRound,
  FileSpreadsheet,
  Printer,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Modal from '@/app/components/ui/Modal';
import ConfirmModal from '@/app/components/ui/ConfirmModal';
import { useToast } from '@/app/components/ui/ToastProvider';
import {
  deleteComputer,
  addComputerLog,
} from '@/app/actions/computerActions';

const statusBadges = {
  running: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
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
  if (!purchaseDate || !warrantyDays) {
    return { text: 'No warranty', expired: false };
  }
  const start = new Date(`${purchaseDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) {
    return { text: 'No warranty', expired: false };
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
  };
}

export default function ComputerManager({
  initialData,
  logsByComputer,
  filtersData,
}) {
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  // Filters & Search
  const [companyId, setCompanyId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [computerType, setComputerType] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  // Pagination
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Interactive Modals & Toggles
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [logTarget, setLogTarget] = useState(null);
  const [showTagModal, setShowTagModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // Cascading Department & Section filter options
  const filteredDepts = useMemo(() => {
    if (!companyId) return filtersData.departments;
    return filtersData.departments.filter(
      (d) => String(d.companyId) === String(companyId)
    );
  }, [filtersData.departments, companyId]);

  const filteredSections = useMemo(() => {
    return filtersData.sections.filter((s) => {
      if (companyId && String(s.companyId) !== String(companyId)) return false;
      if (departmentId && String(s.departmentId) !== String(departmentId))
        return false;
      return true;
    });
  }, [filtersData.sections, companyId, departmentId]);

  // Filtered computer records
  const filteredComputers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialData.filter((row) => {
      if (companyId && String(row.companyId) !== String(companyId)) return false;
      if (departmentId && String(row.departmentId) !== String(departmentId))
        return false;
      if (sectionId && String(row.sectionId) !== String(sectionId)) return false;
      if (brandId && String(row.brandId) !== String(brandId)) return false;
      if (computerType && row.computerType !== computerType) return false;
      if (status && row.status !== status) return false;

      if (!q) return true;
      return [
        row.computerTag,
        row.computerName,
        row.employeeCode,
        row.employeeName,
        row.companyName,
        row.departmentName,
        row.sectionName,
        row.brandName,
        row.modelName,
        row.processorName,
        row.ipAddress,
        row.anydeskId,
        row.biosSerialNo,
      ].some((val) => String(val ?? '').toLowerCase().includes(q));
    });
  }, [
    initialData,
    companyId,
    departmentId,
    sectionId,
    brandId,
    computerType,
    status,
    search,
  ]);

  // Pagination slice
  const totalItems = filteredComputers.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const paginatedRows = filteredComputers.slice(
    startIndex,
    startIndex + rowsPerPage
  );
  const showingFrom = totalItems === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + rowsPerPage, totalItems);

  const copyText = (value, label) => {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    toast.success('Copied', `${label} (${value}) copied to clipboard.`);
  };

  const togglePassword = (id) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExportExcel = () => {
    const headers = [
      'Tag',
      'Device Name',
      'Type',
      'Employee Code',
      'Employee Name',
      'Company',
      'Department',
      'Section',
      'Designation',
      'Brand',
      'Model',
      'Generation',
      'Processor',
      'Motherboard',
      'RAM',
      'Storage',
      'GPU',
      'PSU',
      'Display',
      'BIOS Serial',
      'IP Address',
      'MAC Address',
      'AnyDesk ID',
      'Purchase Date',
      'Warranty Days',
      'Status',
    ];

    const csvRows = [
      headers.join(','),
      ...filteredComputers.map((r) =>
        [
          r.computerTag,
          r.computerName,
          r.computerType,
          r.employeeCode,
          r.employeeName,
          r.companyName,
          r.departmentName,
          r.sectionName,
          r.designation,
          r.brandName,
          r.modelName,
          r.generationName,
          r.processorName,
          r.motherboardName,
          r.ramName,
          r.storageName,
          r.gpuName,
          r.psuName,
          r.displaySize,
          r.biosSerialNo,
          r.ipAddress,
          r.macAddress,
          r.anydeskId,
          r.purchaseDate,
          r.warrantyDays,
          r.status,
        ]
          .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];

    const blob = new Blob([csvRows.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `computer-inventory-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Export Complete', 'Computer inventory exported for Excel.');
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteComputer(deleteTarget.id);
      toast.success('Computer Deleted', `${deleteTarget.computerTag} was removed.`);
      setDeleteTarget(null);
    });
  };

  const handleAddLog = (formData) => {
    startTransition(async () => {
      await addComputerLog(formData);
      toast.success('Lifecycle Updated', 'New hardware/remark log recorded.');
      setLogTarget(null);
    });
  };

  return (
    <div className="space-y-3">
      {/* Top-Right Utility Buttons */}
      <div className="flex flex-wrap items-center justify-end gap-2 print:hidden">
        <button
          type="button"
          onClick={() => setShowTagModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <Tag className="h-3.5 w-3.5 text-[#3730AA]" />
          Tag List
        </button>

        <button
          type="button"
          onClick={() => setShowPasswordModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <KeyRound className="h-3.5 w-3.5 text-[#FF653F]" />
          Password Records
        </button>

        <button
          type="button"
          onClick={handleExportExcel}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
          Export Excel
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <Printer className="h-3.5 w-3.5 text-slate-600" />
          Print Inventory
        </button>

        <Link
          href="/inventory/computer/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3730AA] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#16115E]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Computer
        </Link>
      </div>

      {/* Main Inventory Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        {/* 6 Filter Dropdowns + Search Bar */}
        <div className="grid grid-cols-1 gap-2.5 border-b border-slate-100 p-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 print:hidden">
          <select
            value={companyId}
            onChange={(e) => {
              setCompanyId(e.target.value);
              setDepartmentId('');
              setSectionId('');
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Companies</option>
            {filtersData.companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={departmentId}
            onChange={(e) => {
              setDepartmentId(e.target.value);
              setSectionId('');
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Departments</option>
            {filteredDepts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={sectionId}
            onChange={(e) => {
              setSectionId(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Sections</option>
            {filteredSections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={brandId}
            onChange={(e) => {
              setBrandId(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Brands</option>
            {filtersData.brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={computerType}
            onChange={(e) => {
              setComputerType(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Types</option>
            <option value="Desktop">Desktop</option>
            <option value="Laptop">Laptop</option>
            <option value="Server">Server</option>
            <option value="Workstation">Workstation</option>
            <option value="All-in-One">All-in-One</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="running">Running</option>
            <option value="standby">Standby</option>
            <option value="in_repair">In Repair</option>
            <option value="damaged">Damaged</option>
            <option value="retired">Retired</option>
          </select>

          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search tags, names, employee, IP..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-2.5 text-xs text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:outline-none"
            />
          </div>
        </div>

{/* Dense Multi-Line Inventory Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] lg:min-w-0 text-left text-[11px]">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="w-8 px-2 py-2.5 text-center">#</th>
                <th className="px-2.5 py-2.5">IDENTITY & TAG</th>
                <th className="px-2.5 py-2.5">ASSIGNMENT & LOCATION</th>
                <th className="px-2.5 py-2.5">HARDWARE & SPECS</th>
                <th className="px-2.5 py-2.5">REMOTE & NETWORK</th>
                <th className="px-2.5 py-2.5">LIFECYCLE</th>
                <th className="px-2 py-2.5 text-center">STATUS</th>
                <th className="px-2.5 py-2.5 text-right print:hidden">ACTIONS</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {paginatedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-sm text-slate-400"
                  >
                    No computer records found. Click &apos;+ Add Computer&apos; to register an asset.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row, index) => {
                  const warranty = getWarrantyInfo(
                    row.purchaseDate,
                    row.warrantyDays
                  );
                  const rowLogs = logsByComputer[row.id] || [];
                  const isPwdShown = Boolean(visiblePasswords[row.id]);

                  return (
                    <tr
                      key={row.id}
                      className="align-top transition hover:bg-[#3730AA]/[0.02]"
                    >
                      {/* # */}
                      <td className="px-2 py-2.5 text-center font-semibold text-slate-400">
                        {startIndex + index + 1}
                      </td>

                      {/* IDENTITY & TAG */}
                      <td className="px-2.5 py-2.5 leading-snug">
                        <div className="flex items-center gap-1 font-bold text-[#16115E]">
                          <span className="whitespace-nowrap">{row.computerTag}</span>
                          <button
                            type="button"
                            onClick={() => copyText(row.computerTag, 'Computer Tag')}
                            className="shrink-0 text-slate-400 hover:text-[#3730AA]"
                            title="Copy Tag"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="text-slate-500">
                          Device: <strong className="font-semibold text-[#16115E]">{row.computerName}</strong>
                        </div>
                        <div className="text-slate-500">
                          Purchase: <span className="font-medium text-slate-700">{formatDate(row.purchaseDate)}</span>
                        </div>
                        <div className="text-slate-500">
                          Warranty:{' '}
                          <span
                            className={`font-semibold ${
                              warranty.expired ? 'text-[#FF653F]' : 'text-emerald-600'
                            }`}
                          >
                            {warranty.text}
                          </span>
                        </div>
                      </td>

                      {/* ASSIGNMENT & LOCATION */}
                      <td className="px-2.5 py-2.5 leading-snug">
                        <div className="font-bold uppercase text-[#16115E]">
                          {row.employeeCode} <span className="text-slate-300">|</span> {row.employeeName}
                        </div>
                        <div className="text-slate-500">
                          Company: <span className="font-medium text-slate-700">{row.companyName}</span>
                        </div>
                        <div className="text-slate-500">
                          Dept: <span className="font-medium text-slate-700">{row.departmentName}</span>
                        </div>
                        <div className="text-slate-500">
                          Section: <span className="font-medium text-slate-700">{row.sectionName}</span>
                        </div>
                        <div className="text-slate-500">
                          Desig: <span className="font-medium text-slate-700">{row.designation}</span>
                        </div>
                      </td>

                      {/* HARDWARE & SPECS */}
                      <td className="max-w-[270px] px-2.5 py-2.5 leading-snug">
                        <div className="font-bold uppercase text-[#16115E]">
                          {[row.computerType, row.brandName, row.modelName, row.generationName]
                            .filter(Boolean)
                            .join(' | ')}
                        </div>
                        <div className="text-slate-600">
                          CPU: <strong className="font-semibold text-[#16115E]">{row.processorName || 'N/A'}</strong>
                          {row.motherboardName && (
                            <> • MB: <strong className="font-semibold text-[#16115E]">{row.motherboardName}</strong></>
                          )}
                        </div>
                        <div className="text-slate-600">
                          Memory: <strong className="font-semibold text-[#16115E]">{row.ramName || 'N/A'}</strong>
                          {row.storageName && (
                            <> • Storage: <strong className="font-semibold text-[#16115E]">{row.storageName}</strong></>
                          )}
                        </div>
                        <div className="text-slate-600">
                          Graphics: <strong className="font-semibold text-[#16115E]">{row.gpuName || 'Integrated'}</strong>
                          {row.psuName && (
                            <> • PW: <strong className="font-semibold text-[#16115E]">{row.psuName}</strong></>
                          )}
                        </div>
                        <div className="text-slate-600">
                          Bios Serial: <span className="font-mono font-medium text-slate-700">{row.biosSerialNo || 'N/A'}</span>
                          {row.displaySize && (
                            <> • Display: <strong className="font-semibold text-[#16115E]">{row.displaySize}</strong></>
                          )}
                        </div>
                      </td>

                      {/* REMOTE & NETWORK */}
                      <td className="px-2.5 py-2.5 leading-snug">
                        <div className="flex items-center gap-1">
                          <span className="w-14 shrink-0 text-[10px] font-semibold uppercase text-slate-400">
                            NETWORK
                          </span>
                          <span className="text-slate-300">:</span>
                          <span className="font-mono font-bold text-[#16115E]">
                            {row.ipAddress || '-'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="w-14 shrink-0 text-[10px] font-semibold uppercase text-slate-400">
                            MAC
                          </span>
                          <span className="text-slate-300">:</span>
                          <span className="font-mono text-slate-700">
                            {row.macAddress || '-'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="w-14 shrink-0 text-[10px] font-semibold uppercase text-slate-400">
                            REMOTE
                          </span>
                          <span className="text-slate-300">:</span>
                          <span className="font-mono font-semibold text-[#16115E]">
                            {row.anydeskId || '-'}
                          </span>
                          {row.anydeskId && (
                            <button
                              type="button"
                              onClick={() => copyText(row.anydeskId, 'AnyDesk ID')}
                              className="text-slate-400 hover:text-[#3730AA]"
                              title="Copy AnyDesk ID"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="w-14 shrink-0 text-[10px] font-semibold uppercase text-slate-400">
                            PASSWORD
                          </span>
                          <span className="text-slate-300">:</span>
                          <span className="font-mono font-semibold text-[#16115E]">
                            {row.loginPassword
                              ? isPwdShown
                                ? row.loginPassword
                                : '••••••••'
                              : '-'}
                          </span>
                          {row.loginPassword && (
                            <button
                              type="button"
                              onClick={() => togglePassword(row.id)}
                              className="text-slate-400 hover:text-[#3730AA]"
                              title={isPwdShown ? 'Hide Password' : 'Show Password'}
                            >
                              {isPwdShown ? (
                                <EyeOff className="h-3 w-3" />
                              ) : (
                                <Eye className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>

                      {/* LIFECYCLE */}
                      <td className="max-w-[180px] px-2.5 py-2.5 leading-snug">
                        {rowLogs.length === 0 ? (
                          <span className="italic text-slate-400">No logs recorded</span>
                        ) : (
                          <div className="space-y-1">
                            {rowLogs.slice(0, 3).map((lg) => (
                              <div
                                key={lg.id}
                                className="flex items-start justify-between gap-1.5"
                              >
                                <span className="truncate text-slate-600">
                                  <strong className="font-semibold text-[#16115E]">
                                    [{lg.category}]
                                  </strong>{' '}
                                  {lg.description}
                                </span>
                                <span className="shrink-0 text-[10px] text-slate-400">
                                  {formatDate(lg.logDate)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>

                      {/* STATUS */}
                      <td className="px-2.5 py-2.5 text-center">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            statusBadges[row.status] || statusBadges.running
                          }`}
                        >
                          {statusLabels[row.status] || row.status}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-2.5 py-2.5 text-right print:hidden">
                        <div className="inline-flex items-center justify-end gap-0.5">
                          <Link
                            href={`/inventory/computer/${row.id}`}
                            title="Open Asset Dossier"
                            className="rounded p-1 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => setLogTarget(row)}
                            title="Add Hardware / Security Log"
                            className="rounded p-1 text-slate-400 transition hover:bg-[#FFC85C]/30 hover:text-[#16115E]"
                          >
                            <History className="h-3.5 w-3.5" />
                          </button>

                          <Link
                            href={`/inventory/computer/${row.id}/edit`}
                            title="Edit Computer"
                            className="rounded p-1 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
                          >
                            <SquarePen className="h-3.5 w-3.5" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            title="Delete Computer"
                            className="rounded p-1 text-slate-400 transition hover:bg-[#FF653F]/10 hover:text-[#FF653F]"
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

        {/* Bottom Footer: Showing X to Y of Z + ROWS Selector + Page Pills */}
        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div className="flex flex-wrap items-center gap-4">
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
              computers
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
                <option value={7}>7</option>
                <option value={10}>10</option>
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
      </div>

      {/* Add Hardware / Lifecycle Log Modal */}
      <Modal
        isOpen={Boolean(logTarget)}
        onClose={() => setLogTarget(null)}
        title={`Add Lifecycle Log — ${logTarget?.computerTag || ''}`}
      >
        <form action={handleAddLog} className="space-y-4">
          <input type="hidden" name="computerId" value={logTarget?.id || ''} />

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Log Category *
            </label>
            <select
              name="category"
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none"
            >
              <option value="RAM Upgrade">RAM Upgrade</option>
              <option value="Storage">Storage Upgrade / Swap</option>
              <option value="Security">Security / Password Update</option>
              <option value="Repair">Repair / Maintenance</option>
              <option value="Remark">Remark / Accessory</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Date *
            </label>
            <input
              name="logDate"
              type="date"
              defaultValue={new Date().toISOString().split('T')[0]}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Description *
            </label>
            <textarea
              name="description"
              rows={3}
              required
              placeholder="e.g., DDR4 16GB 3200MHz -> DDR4 32GB 3200MHz"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setLogTarget(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-[#FF653F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e5532f]"
            >
              {isPending ? 'Saving...' : 'Save Log'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Full Asset Details Modal */}
      <Modal
        isOpen={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={`${viewTarget?.computerTag || ''} — Full Specifications`}
        maxWidth="max-w-2xl"
      >
        {viewTarget && (
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="font-bold text-[#16115E]">Assigned User</div>
              <div className="mt-1 text-slate-600">
                {viewTarget.employeeCode} — {viewTarget.employeeName}
              </div>
              <div className="text-slate-500">
                {viewTarget.companyName} / {viewTarget.departmentName} /{' '}
                {viewTarget.sectionName}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="font-bold text-[#16115E]">Network & Remote</div>
              <div className="mt-1 font-mono text-slate-600">
                IP: {viewTarget.ipAddress || 'N/A'} | MAC:{' '}
                {viewTarget.macAddress || 'N/A'}
              </div>
              <div className="font-mono text-slate-600">
                AnyDesk: {viewTarget.anydeskId || 'N/A'} | Pass:{' '}
                {viewTarget.loginPassword || 'N/A'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 sm:col-span-2">
              <div className="font-bold text-[#16115E]">Remarks</div>
              <div className="mt-1 text-slate-600">
                {viewTarget.remarks || 'No general remarks.'}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Tag List Quick Modal */}
      <Modal
        isOpen={showTagModal}
        onClose={() => setShowTagModal(false)}
        title="Computer Asset Tag Stickers"
        maxWidth="max-w-2xl"
      >
        <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
          {filteredComputers.map((c) => (
            <div
              key={c.id}
              className="rounded-lg border border-dashed border-[#3730AA]/40 bg-slate-50 p-3 text-center"
            >
              <div className="text-[10px] font-bold uppercase text-[#3730AA]">
                {c.companyName}
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold text-[#16115E]">
                {c.computerTag}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-slate-500">
                {c.employeeName}
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Password Records Quick Modal */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        title="Sensitive Access & Password Directory"
        maxWidth="max-w-2xl"
      >
        <div className="max-h-96 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Tag</th>
                <th className="px-3 py-2">Employee</th>
                <th className="px-3 py-2">IP / AnyDesk</th>
                <th className="px-3 py-2">Password</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredComputers.map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-2 font-mono font-bold text-[#16115E]">
                    {c.computerTag}
                  </td>
                  <td className="px-3 py-2 text-slate-700">{c.employeeName}</td>
                  <td className="px-3 py-2 font-mono text-slate-600">
                    {c.ipAddress || '-'} / {c.anydeskId || '-'}
                  </td>
                  <td className="px-3 py-2 font-mono font-bold text-[#FF653F]">
                    {c.loginPassword || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        isPending={isPending}
        title="Delete Computer Asset"
        message={`Are you sure you want to delete "${deleteTarget?.computerTag}" (${deleteTarget?.computerName})?`}
      />
    </div>
  );
}