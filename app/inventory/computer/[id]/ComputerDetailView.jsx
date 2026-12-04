'use client';

import { useState, useTransition, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Printer,
  FileSignature,
  ClipboardCheck,
  FileSpreadsheet,
  QrCode,
  SquarePen,
  Trash2,
  Tag,
  User,
  Monitor,
  ShieldCheck,
  FolderCheck,
  Layers,
  Building2,
  Users,
  Cpu,
  Barcode,
  CircuitBoard,
  MemoryStick,
  HardDrive,
  Gpu,
  PlugZap,
  KeyRound,
  FileText,
  MessageSquareText,
  Globe,
  Laptop,
  Key,
  Receipt,
  ArrowLeftRight,
  MapPin,
  Eye,
  EyeOff,
  Download,
  Upload,
} from 'lucide-react';
import Modal from '@/app/components/ui/Modal';
import ConfirmModal from '@/app/components/ui/ConfirmModal';
import { useToast } from '@/app/components/ui/ToastProvider';
import { deleteComputer } from '@/app/actions/computerActions';
import {
  logComputerEvent,
  uploadComputerDocument,
  deleteComputerDocument,
} from '@/app/actions/computerDetailActions';

const TABS = [
  { key: 'overview', label: 'Overview', icon: Layers, hasCount: false },
  { key: 'section', label: 'Section', icon: Building2, hasCount: true },
  { key: 'employee', label: 'Employee', icon: Users, hasCount: true },
  { key: 'generation', label: 'Generation', icon: Cpu, hasCount: true },
  { key: 'bios', label: 'BIOS', icon: Barcode, hasCount: true },
  { key: 'cpu', label: 'CPU', icon: Cpu, hasCount: true },
  { key: 'motherboard', label: 'Motherboard', icon: CircuitBoard, hasCount: true },
  { key: 'memory', label: 'Memory', icon: MemoryStick, hasCount: true },
  { key: 'storage', label: 'Storage', icon: HardDrive, hasCount: true },
  { key: 'gpu', label: 'GPU', icon: Gpu, hasCount: true },
  { key: 'power', label: 'Power', icon: PlugZap, hasCount: true },
  { key: 'password', label: 'Password', icon: KeyRound, hasCount: true },
  { key: 'document', label: 'Document', icon: FileText, hasCount: true },
  { key: 'remarks', label: 'Remarks', icon: MessageSquareText, hasCount: true },
];

const statusBadgeMap = {
  running: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  standby: 'bg-[#FFC85C]/30 text-[#16115E] ring-1 ring-[#FFC85C]',
  in_repair: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  damaged: 'bg-[#FF653F]/15 text-[#FF653F] ring-1 ring-[#FF653F]/30',
  retired: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
};

function formatShortDate(dateStr) {
  if (!dateStr) return 'N/A';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatLongDate(dateStr) {
  if (!dateStr) return 'N/A';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: '2-digit',
    year: 'numeric',
  });
}

function getWarrantySummary(purchaseDate, warrantyDays) {
  if (!purchaseDate || !warrantyDays) {
    return { badge: 'N/A', expired: false };
  }
  const start = new Date(`${purchaseDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) return { badge: 'N/A', expired: false };
  const exp = new Date(start);
  exp.setDate(exp.getDate() + Number(warrantyDays));
  const expired = exp < new Date();
  return {
    badge: expired
      ? 'Expired'
      : `Valid till ${exp.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })}`,
    expired,
  };
}

export default function ComputerDetailView({
  asset,
  logs,
  documents,
  options,
}) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const [activeTab, setActiveTab] = useState('overview');
  const [showPassword, setShowPassword] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [docModalType, setDocModalType] = useState(null); // 'signoff' | 'clearance' | 'sticker'

  const today = new Date().toISOString().split('T')[0];
  const warranty = getWarrantySummary(asset.purchaseDate, asset.warrantyDays);

  // Group logs by tabKey
  const logsByTab = useMemo(() => {
    const grouped = {};
    logs.forEach((l) => {
      const k = l.tabKey || 'remarks';
      if (!grouped[k]) grouped[k] = [];
      grouped[k].push(l);
    });
    return grouped;
  }, [logs]);

  const getTabCount = (key) => {
    if (key === 'document') return documents.length;
    return (logsByTab[key] || []).length;
  };

  const handleDeleteAsset = () => {
    startTransition(async () => {
      await deleteComputer(asset.id);
      toast.success('Asset Deleted', `${asset.computerTag} has been deleted.`);
      router.push('/inventory/computer');
    });
  };

  const handleLogSubmit = (formData) => {
    startTransition(async () => {
      const res = await logComputerEvent(formData);
      if (res?.error) {
        toast.error('Validation Error', res.error);
        return;
      }
      toast.success('Record Updated', 'Change history has been logged.');
    });
  };

  const handleDocumentUpload = (formData) => {
    startTransition(async () => {
      const res = await uploadComputerDocument(formData);
      if (res?.error) {
        toast.error('Upload Error', res.error);
        return;
      }
      toast.success('Document Uploaded', 'Compliance file attached to asset.');
    });
  };

  const handleDocumentDelete = (docId) => {
    startTransition(async () => {
      await deleteComputerDocument(docId, asset.id);
      toast.success('Document Removed', 'File deleted from compliance records.');
    });
  };

  const handleExportDossier = () => {
    const rows = [
      ['Tag', 'Device Name', 'Type', 'Employee', 'Company', 'Department', 'Section', 'Brand', 'Model', 'Generation', 'CPU', 'Motherboard', 'RAM', 'Storage', 'GPU', 'PSU', 'BIOS Serial', 'IP', 'AnyDesk', 'Status'].join(','),
      [
        asset.computerTag,
        asset.computerName,
        asset.computerType,
        `${asset.employeeCode} - ${asset.employeeName}`,
        asset.companyName,
        asset.departmentName,
        asset.sectionName,
        asset.brandName,
        asset.modelName,
        asset.generationName,
        asset.processorName,
        asset.motherboardName,
        asset.ramName,
        asset.storageName,
        asset.gpuName,
        asset.psuName,
        asset.biosSerialNo,
        asset.ipAddress,
        asset.anydeskId,
        asset.status,
      ]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(','),
      '',
      ['Date', 'Tab', 'Category', 'Previous', 'New', 'Authorized By', 'Notes'].join(','),
      ...logs.map((l) =>
        [
          l.logDate,
          l.tabKey,
          l.category,
          l.previousValue,
          l.newValue,
          l.authorizedBy,
          l.description,
        ]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${asset.computerTag}-dossier.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Dossier Exported', `${asset.computerTag}-dossier.csv downloaded.`);
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15';
  const labelClass =
    'mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500';

  const currentTabLogs = logsByTab[activeTab] || [];

  // Map current value & dropdown options for hardware/spec tabs
  const specTabConfigs = {
    generation: {
      title: 'GENERATION CHANGE HISTORY',
      formTitle: 'LOG GENERATION CHANGE',
      currentLabel: 'CURRENT GENERATION',
      currentValue: asset.generationName || 'Not Specified',
      selectLabel: 'NEW GENERATION *',
      items: options.generations,
      buttonLabel: 'Update Generation',
    },
    bios: {
      title: 'BIOS / SERIAL NUMBER HISTORY',
      formTitle: 'LOG SERIAL UPDATE',
      currentLabel: 'CURRENT BIOS / SERIAL NO.',
      currentValue: asset.biosSerialNo || 'Not Specified',
      textLabel: 'NEW BIOS / SERIAL NO. *',
      placeholder: 'Enter new BIOS or serial number...',
      buttonLabel: 'Update Serial No.',
    },
    cpu: {
      title: 'PROCESSOR (CPU) UPGRADE HISTORY',
      formTitle: 'LOG CPU UPGRADE',
      currentLabel: 'CURRENT PROCESSOR',
      currentValue: asset.processorName || 'Not Specified',
      selectLabel: 'NEW PROCESSOR *',
      items: options.processors,
      buttonLabel: 'Update Processor',
    },
    motherboard: {
      title: 'MOTHERBOARD REPLACEMENT HISTORY',
      formTitle: 'LOG MOTHERBOARD SWAP',
      currentLabel: 'CURRENT MOTHERBOARD',
      currentValue: asset.motherboardName || 'Not Specified',
      selectLabel: 'NEW MOTHERBOARD *',
      items: options.motherboards,
      buttonLabel: 'Update Motherboard',
    },
    memory: {
      title: 'MEMORY (RAM) UPGRADE HISTORY',
      formTitle: 'LOG MEMORY UPGRADE',
      currentLabel: 'CURRENT MEMORY (RAM)',
      currentValue: asset.ramName || 'Not Specified',
      selectLabel: 'NEW MEMORY CONFIGURATION *',
      items: options.rams,
      buttonLabel: 'Update Memory',
    },
    storage: {
      title: 'STORAGE CONFIGURATION HISTORY',
      formTitle: 'LOG STORAGE CHANGE',
      currentLabel: 'CURRENT STORAGE',
      currentValue: asset.storageName || 'Not Specified',
      selectLabel: 'NEW STORAGE CONFIGURATION *',
      items: options.storages,
      buttonLabel: 'Update Storage',
    },
    gpu: {
      title: 'GPU / GRAPHICS HISTORY',
      formTitle: 'LOG GPU CHANGE',
      currentLabel: 'CURRENT GRAPHICS CARD',
      currentValue: asset.gpuName || 'Integrated Graphics',
      selectLabel: 'NEW GPU / GRAPHICS *',
      items: options.gpus,
      buttonLabel: 'Update GPU',
    },
    power: {
      title: 'POWER SUPPLY (PSU) HISTORY',
      formTitle: 'LOG POWER SUPPLY SWAP',
      currentLabel: 'CURRENT POWER SUPPLY',
      currentValue: asset.psuName || 'Standard PSU',
      selectLabel: 'NEW POWER SUPPLY *',
      items: options.psus,
      buttonLabel: 'Update PSU',
    },
    password: {
      title: 'CREDENTIAL & PASSWORD AUDIT LOG',
      formTitle: 'LOG PASSWORD ROTATION',
      currentLabel: 'CURRENT LOGIN PASSWORD',
      currentValue: asset.loginPassword || 'Not Set',
      textLabel: 'NEW LOGIN PASSWORD *',
      placeholder: 'Enter new system password...',
      buttonLabel: 'Update Password',
    },
  };

  return (
    <div className="space-y-4">
      {/* TOP ACTION BUTTON BAR */}
      <div className="flex flex-wrap items-center justify-end gap-2 print:hidden">
        <Link
          href="/inventory/computer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <Printer className="h-3.5 w-3.5 text-slate-600" />
          Print
        </button>

        <button
          type="button"
          onClick={() => setDocModalType('signoff')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <FileSignature className="h-3.5 w-3.5 text-[#3730AA]" />
          Sign-off
        </button>

        <button
          type="button"
          onClick={() => setDocModalType('clearance')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <ClipboardCheck className="h-3.5 w-3.5 text-slate-600" />
          Clearance
        </button>

        <button
          type="button"
          onClick={handleExportDossier}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
          Dossier
        </button>

        <button
          type="button"
          onClick={() => setDocModalType('sticker')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <QrCode className="h-3.5 w-3.5 text-[#3730AA]" />
          Sticker
        </button>

        <Link
          href={`/inventory/computer/${asset.id}/edit`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3730AA] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#16115E]"
        >
          <SquarePen className="h-3.5 w-3.5" />
          Edit
        </Link>

        <button
          type="button"
          onClick={() => setDeleteOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF653F]/30 bg-[#FF653F]/10 px-3 py-1.5 text-xs font-semibold text-[#FF653F] transition hover:bg-[#FF653F] hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      </div>

      {/* 5 SUMMARY KPI CARDS */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {/* 1. ASSET IDENTITY */}
        <div className="relative flex items-center gap-3.5 rounded-xl border border-slate-200 border-l-4 border-l-[#3730AA] bg-white p-4 shadow-2xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3730AA]/10 text-[#3730AA]">
            <Tag className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Asset Identity
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                  statusBadgeMap[asset.status] || statusBadgeMap.running
                }`}
              >
                {asset.status}
              </span>
            </div>
            <div className="mt-0.5 truncate text-sm font-extrabold text-[#16115E]">
              {asset.computerTag}
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <Laptop className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{asset.computerName}</span>
            </div>
          </div>
        </div>

        {/* 2. ASSIGNED EMPLOYEE */}
        <div className="flex items-center gap-3.5 rounded-xl border border-slate-200 border-l-4 border-l-sky-500 bg-white p-4 shadow-2xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <User className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Assigned Employee
            </span>
            <div className="mt-0.5 truncate text-sm font-extrabold uppercase text-[#16115E]">
              {asset.employeeName}
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <Building2 className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{asset.sectionName}</span>
            </div>
          </div>
        </div>

        {/* 3. HARDWARE PROFILE */}
        <div className="flex items-center gap-3.5 rounded-xl border border-slate-200 border-l-4 border-l-purple-500 bg-white p-4 shadow-2xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
            <Monitor className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Hardware Profile
            </span>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="truncate text-sm font-extrabold text-[#16115E]">
                {asset.brandName || 'Custom'}
              </span>
              <span className="rounded bg-purple-50 px-1.5 py-0.5 text-[10px] font-bold text-purple-700">
                {asset.computerType}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <Cpu className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{asset.modelName || 'Standard Model'}</span>
            </div>
          </div>
        </div>

        {/* 4. WARRANTY STATUS */}
        <div className="flex items-center gap-3.5 rounded-xl border border-slate-200 border-l-4 border-l-[#FFC85C] bg-white p-4 shadow-2xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFC85C]/25 text-[#16115E]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Warranty Status
            </span>
            <div className="mt-0.5">
              <span
                className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold ${
                  warranty.expired
                    ? 'bg-[#FF653F]/15 text-[#FF653F]'
                    : 'bg-slate-100 text-[#16115E]'
                }`}
              >
                {warranty.badge}
              </span>
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {formatShortDate(asset.purchaseDate)}
            </div>
          </div>
        </div>

        {/* 5. COMPLIANCE */}
        <div className="flex items-center gap-3.5 rounded-xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <FolderCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Compliance
            </span>
            <div className="mt-0.5 text-sm font-extrabold text-[#16115E]">
              {documents.length}{' '}
              <span className="text-xs font-medium text-slate-500">Doc(s)</span>
            </div>
            <div className="mt-0.5 text-xs font-medium text-emerald-600">
              {logs.length} Audits
            </div>
          </div>
        </div>
      </div>

      {/* 14-TAB NAVIGATION RIBBON */}
      <div className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 shadow-2xs print:hidden">
        {TABS.map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.key;
          const count = tab.hasCount ? getTabCount(tab.key) : 0;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-[#3730AA]/10 text-[#3730AA] ring-1 ring-[#3730AA]/30'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-[#16115E]'
              }`}
            >
              <TabIcon
                className={`h-3.5 w-3.5 ${
                  isActive ? 'text-[#3730AA]' : 'text-slate-400'
                }`}
              />
              <span>{tab.label}</span>
              {tab.hasCount && (
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? 'bg-[#3730AA] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Left 2 Columns: INTERNAL COMPONENT BREAKDOWN + STATIC ASSET REMARKS */}
          <div className="space-y-4 lg:col-span-2">
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-[#3730AA]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                    Internal Component Breakdown
                  </h3>
                </div>
                <span className="rounded-full bg-[#3730AA]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#3730AA]">
                  6 Hardware Specs
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {/* Processor */}
                <div className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#3730AA]/10 text-[#3730AA]">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Processor (CPU)
                    </div>
                    <div className="mt-0.5 truncate text-xs font-bold text-[#16115E]">
                      {asset.processorName || 'Not Specified'}
                    </div>
                  </div>
                </div>

                {/* Motherboard */}
                <div className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                    <CircuitBoard className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Motherboard
                    </div>
                    <div className="mt-0.5 truncate text-xs font-bold text-[#16115E]">
                      {asset.motherboardName || 'Not Specified'}
                    </div>
                  </div>
                </div>

                {/* Memory (RAM) */}
                <div className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <MemoryStick className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Memory (RAM)
                    </div>
                    <div className="mt-0.5 truncate text-xs font-bold text-[#16115E]">
                      {asset.ramName || 'Not Specified'}
                    </div>
                  </div>
                </div>

                {/* Storage Configuration */}
                <div className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFC85C]/35 text-[#16115E]">
                    <HardDrive className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Storage Configuration
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-[#16115E]">
                      <span className="truncate">
                        {asset.storageName || 'Not Specified'}
                      </span>
                      {asset.diskType && (
                        <span className="shrink-0 rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                          {asset.diskType}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Monitor / Display */}
                <div className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
                    <Monitor className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Monitor / Display
                    </div>
                    <div className="mt-0.5 truncate text-xs font-bold text-[#16115E]">
                      {asset.displaySize || 'No Monitor Assigned'}
                    </div>
                  </div>
                </div>

                {/* GPU / Graphics */}
                <div className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FF653F]/15 text-[#FF653F]">
                    <Gpu className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      GPU / Graphics
                    </div>
                    <div className="mt-0.5 truncate text-xs font-bold text-[#16115E]">
                      {asset.gpuName || 'Integrated Graphics'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Static Asset Remarks */}
              <div className="mt-5">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <MessageSquareText className="h-3.5 w-3.5 text-slate-400" />
                  Static Asset Remarks
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                  {asset.remarks ||
                    'No static remarks recorded for this computer asset.'}
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: NETWORK & ACCESS + PROCUREMENT REF */}
          <div className="space-y-4">
            {/* Network & Access */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[#3730AA]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                    Network & Access
                  </h3>
                </div>
                <span className="rounded bg-[#FF653F]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FF653F]">
                  Restricted
                </span>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                <div className="flex items-center justify-between py-2.5">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      IP Address
                    </div>
                    <div className="mt-0.5 font-mono font-bold text-[#16115E]">
                      {asset.ipAddress || 'Not Configured'}
                    </div>
                  </div>
                  <Globe className="h-4 w-4 text-slate-300" />
                </div>

                <div className="flex items-center justify-between py-2.5">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      AnyDesk ID
                    </div>
                    <div className="mt-0.5 font-mono font-bold text-[#16115E]">
                      {asset.anydeskId || 'Not Configured'}
                    </div>
                  </div>
                  <Laptop className="h-4 w-4 text-slate-300" />
                </div>

                <div className="flex items-center justify-between py-2.5">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Login Password
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      {asset.loginPassword ? (
                        <>
                          <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                            {showPassword ? asset.loginPassword : '••••••••'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowPassword((p) => !p)}
                            className="text-slate-400 hover:text-[#3730AA]"
                          >
                            {showPassword ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </>
                      ) : (
                        <span className="text-slate-400">Not Set</span>
                      )}
                    </div>
                  </div>
                  <Key className="h-4 w-4 text-slate-300" />
                </div>
              </div>
            </section>

            {/* Procurement Ref */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Receipt className="h-4 w-4 text-[#3730AA]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                  Procurement Ref
                </h3>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[11px] font-bold uppercase text-slate-400">
                    Invoice Ref
                  </span>
                  <span className="rounded bg-slate-100 px-2.5 py-1 font-semibold text-[#16115E]">
                    {asset.purchaseInvoiceNo || 'No invoice'}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[11px] font-bold uppercase text-slate-400">
                    Purchase Date
                  </span>
                  <span className="font-bold text-[#16115E]">
                    {formatLongDate(asset.purchaseDate)}
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: SECTION TRANSFER */}
      {activeTab === 'section' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Left 2 Columns: Department Transfer History */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-2">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#3730AA]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                  Department Transfer History
                </h3>
              </div>
              <span className="rounded-full bg-[#3730AA]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#3730AA]">
                {currentTabLogs.length} Transfer(s)
              </span>
            </div>

            {currentTabLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                  <Building2 className="h-6 w-6" />
                </div>
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-600">
                  No Transfer History
                </p>
                <p className="mt-1 max-w-xs text-xs text-slate-400">
                  This asset has remained in its original department (
                  <strong className="text-slate-600">{asset.sectionName}</strong>
                  ) since onboarding.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {currentTabLogs.map((log) => (
                  <div key={log.id} className="flex items-start justify-between py-3 text-xs">
                    <div>
                      <div className="font-bold text-[#16115E]">
                        {log.previousValue} → {log.newValue}
                      </div>
                      <div className="mt-0.5 text-slate-500">{log.description}</div>
                      {log.authorizedBy && (
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          Authorized by: {log.authorizedBy}
                        </div>
                      )}
                    </div>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                      {formatShortDate(log.logDate)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Right Column: LOG TRANSFER */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <ArrowLeftRight className="h-4 w-4 text-[#3730AA]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                Log Transfer
              </h3>
            </div>

            <form action={handleLogSubmit} className="space-y-3.5">
              <input type="hidden" name="computerId" value={asset.id} />
              <input type="hidden" name="tabKey" value="section" />
              <input type="hidden" name="previousValue" value={asset.sectionName} />

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Current Section
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-[#16115E]">
                  <MapPin className="h-3.5 w-3.5 text-[#3730AA]" />
                  <span>{asset.sectionName}</span>
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  New Section <span className="text-[#FF653F]">*</span>
                </label>
                <select name="newSectionId" required className={inputClass}>
                  <option value="">Search for a section...</option>
                  {options.sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.companyShort} - {s.departmentName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Transfer Date <span className="text-[#FF653F]">*</span>
                </label>
                <input
                  name="logDate"
                  type="date"
                  defaultValue={today}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Authorized By (Manager)</label>
                <input
                  name="authorizedBy"
                  placeholder="e.g., IT Head / Manager"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Transfer Reason</label>
                <textarea
                  name="reason"
                  rows={3}
                  placeholder="Reason for transfer..."
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#3730AA] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#16115E] disabled:opacity-50"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                {isPending ? 'Processing...' : 'Execute Transfer'}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 3: EMPLOYEE CUSTODY HISTORY */}
      {activeTab === 'employee' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-2">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#3730AA]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                  Employee Custody & Handover History
                </h3>
              </div>
              <span className="rounded-full bg-[#3730AA]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#3730AA]">
                {currentTabLogs.length} Handover(s)
              </span>
            </div>

            {currentTabLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <Users className="h-8 w-8 text-slate-300" />
                <p className="mt-3 text-xs font-bold uppercase text-slate-600">
                  No Reassignment History
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Assigned to <strong>{asset.employeeName}</strong> ({asset.employeeCode}) since initial deployment.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {currentTabLogs.map((log) => (
                  <div key={log.id} className="flex items-start justify-between py-3 text-xs">
                    <div>
                      <div className="font-bold text-[#16115E]">
                        {log.previousValue} → {log.newValue}
                      </div>
                      <div className="mt-0.5 text-slate-500">{log.description}</div>
                    </div>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                      {formatShortDate(log.logDate)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <ArrowLeftRight className="h-4 w-4 text-[#3730AA]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                Reassign Employee
              </h3>
            </div>

            <form action={handleLogSubmit} className="space-y-3.5">
              <input type="hidden" name="computerId" value={asset.id} />
              <input type="hidden" name="tabKey" value="employee" />
              <input
                type="hidden"
                name="previousValue"
                value={`${asset.employeeCode} - ${asset.employeeName}`}
              />

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Current Custodian
                </div>
                <div className="mt-1 text-xs font-bold text-[#16115E]">
                  {asset.employeeCode} — {asset.employeeName}
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  New Employee <span className="text-[#FF653F]">*</span>
                </label>
                <select name="newEmployeeId" required className={inputClass}>
                  <option value="">Select employee...</option>
                  {options.employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.employeeCode} — {e.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Handover Date <span className="text-[#FF653F]">*</span>
                </label>
                <input
                  name="logDate"
                  type="date"
                  defaultValue={today}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Authorized By</label>
                <input
                  name="authorizedBy"
                  placeholder="e.g., IT Head / HR"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Handover Notes</label>
                <textarea
                  name="reason"
                  rows={3}
                  placeholder="Reason for reassignment..."
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-lg bg-[#3730AA] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#16115E] disabled:opacity-50"
              >
                {isPending ? 'Saving...' : 'Confirm Handover'}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TABS 4–12: HARDWARE & CREDENTIAL UPGRADE LOGS */}
      {specTabConfigs[activeTab] && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-2">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                {specTabConfigs[activeTab].title}
              </h3>
              <span className="rounded-full bg-[#3730AA]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#3730AA]">
                {currentTabLogs.length} Record(s)
              </span>
            </div>

            {currentTabLogs.length === 0 ? (
              <div className="py-14 text-center text-xs text-slate-400">
                No change logs recorded under this component yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {currentTabLogs.map((log) => (
                  <div key={log.id} className="flex items-start justify-between py-3 text-xs">
                    <div>
                      <div className="font-bold text-[#16115E]">
                        {log.previousValue} → {log.newValue}
                      </div>
                      <div className="mt-0.5 text-slate-500">{log.description}</div>
                      {log.authorizedBy && (
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          Authorized by: {log.authorizedBy}
                        </div>
                      )}
                    </div>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                      {formatShortDate(log.logDate)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                {specTabConfigs[activeTab].formTitle}
              </h3>
            </div>

            <form action={handleLogSubmit} className="space-y-3.5">
              <input type="hidden" name="computerId" value={asset.id} />
              <input type="hidden" name="tabKey" value={activeTab} />
              <input
                type="hidden"
                name="previousValue"
                value={specTabConfigs[activeTab].currentValue}
              />

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  {specTabConfigs[activeTab].currentLabel}
                </div>
                <div className="mt-1 font-mono text-xs font-bold text-[#16115E]">
                  {specTabConfigs[activeTab].currentValue}
                </div>
              </div>

              {specTabConfigs[activeTab].items ? (
                <div>
                  <label className={labelClass}>
                    {specTabConfigs[activeTab].selectLabel}
                  </label>
                  <select name="targetId" required className={inputClass}>
                    <option value="">Select option...</option>
                    {specTabConfigs[activeTab].items.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className={labelClass}>
                    {specTabConfigs[activeTab].textLabel}
                  </label>
                  <input
                    name="textValue"
                    required
                    placeholder={specTabConfigs[activeTab].placeholder}
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label className={labelClass}>Date *</label>
                <input
                  name="logDate"
                  type="date"
                  defaultValue={today}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Authorized By</label>
                <input
                  name="authorizedBy"
                  placeholder="e.g., IT Engineer / Head"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Change Notes</label>
                <textarea
                  name="reason"
                  rows={2}
                  placeholder="Optional reason or ticket ref..."
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-lg bg-[#3730AA] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#16115E] disabled:opacity-50"
              >
                {isPending ? 'Saving...' : specTabConfigs[activeTab].buttonLabel}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 13: COMPLIANCE DOCUMENTS */}
      {activeTab === 'document' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-2">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                Compliance & Handover Documents
              </h3>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                {documents.length} Doc(s)
              </span>
            </div>

            {documents.length === 0 ? (
              <div className="py-14 text-center text-xs text-slate-400">
                No signed handover sheets, invoices, or audit documents uploaded yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between py-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#16115E]">{doc.title}</span>
                        <span className="rounded bg-[#3730AA]/10 px-2 py-0.5 text-[10px] font-bold text-[#3730AA]">
                          {doc.docType}
                        </span>
                      </div>
                      {doc.uploadedBy && (
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          Uploaded by: {doc.uploadedBy}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#16115E] hover:bg-slate-50"
                      >
                        <Download className="h-3 w-3" />
                        Open
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDocumentDelete(doc.id)}
                        className="rounded p-1 text-slate-400 hover:bg-[#FF653F]/10 hover:text-[#FF653F]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Upload className="h-4 w-4 text-[#3730AA]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                Upload Document
              </h3>
            </div>

            <form action={handleDocumentUpload} className="space-y-3.5">
              <input type="hidden" name="computerId" value={asset.id} />

              <div>
                <label className={labelClass}>Document Title *</label>
                <input
                  name="title"
                  required
                  placeholder="e.g., Signed Handover Form"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Document Type *</label>
                <select name="docType" className={inputClass}>
                  <option value="Sign-off">Sign-off Sheet</option>
                  <option value="Clearance">Clearance Form</option>
                  <option value="Invoice">Purchase Invoice</option>
                  <option value="Warranty">Warranty Card</option>
                  <option value="General">General Audit Doc</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>File (PDF / Image) *</label>
                <input
                  name="file"
                  type="file"
                  accept=".pdf,image/*"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Uploaded By</label>
                <input
                  name="uploadedBy"
                  placeholder="Your name"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-lg bg-[#3730AA] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#16115E] disabled:opacity-50"
              >
                {isPending ? 'Uploading...' : 'Attach Document'}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 14: REMARKS */}
      {activeTab === 'remarks' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-2">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                Asset Remarks & Accessory Notes
              </h3>
              <span className="rounded-full bg-[#3730AA]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#3730AA]">
                {currentTabLogs.length} Note(s)
              </span>
            </div>

            {currentTabLogs.length === 0 ? (
              <div className="py-14 text-center text-xs text-slate-400">
                No remarks logged for this computer yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {currentTabLogs.map((log) => (
                  <div key={log.id} className="flex items-start justify-between py-3 text-xs">
                    <div>
                      <div className="font-semibold text-[#16115E]">{log.newValue}</div>
                      {log.authorizedBy && (
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          By: {log.authorizedBy}
                        </div>
                      )}
                    </div>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                      {formatShortDate(log.logDate)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
                Add New Remark
              </h3>
            </div>

            <form action={handleLogSubmit} className="space-y-3.5">
              <input type="hidden" name="computerId" value={asset.id} />
              <input type="hidden" name="tabKey" value="remarks" />
              <input type="hidden" name="previousValue" value="Note" />

              <div>
                <label className={labelClass}>Date *</label>
                <input
                  name="logDate"
                  type="date"
                  defaultValue={today}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Remark / Accessory Note *</label>
                <textarea
                  name="reason"
                  rows={3}
                  required
                  placeholder="e.g., Issued Logitech wireless mouse & laptop bag"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Recorded By</label>
                <input
                  name="authorizedBy"
                  placeholder="IT Officer Name"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-lg bg-[#3730AA] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#16115E] disabled:opacity-50"
              >
                {isPending ? 'Saving...' : 'Save Remark'}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* SIGN-OFF / CLEARANCE / STICKER PRINT MODAL */}
      <Modal
        isOpen={Boolean(docModalType)}
        onClose={() => setDocModalType(null)}
        title={
          docModalType === 'signoff'
            ? 'IT Asset Handover Sign-Off Sheet'
            : docModalType === 'clearance'
            ? 'IT Asset Return Clearance Form'
            : 'Printable Asset Tag Sticker'
        }
        maxWidth="max-w-lg"
      >
        {docModalType === 'sticker' ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto max-w-xs rounded-xl border-2 border-dashed border-[#3730AA] bg-slate-50 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#3730AA]">
                {asset.companyName}
              </div>
              <div className="mt-1.5 font-mono text-xl font-black text-[#16115E]">
                {asset.computerTag}
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-600">
                {asset.computerName} • {asset.computerType}
              </div>
              <div className="mt-2 border-t border-slate-200 pt-2 text-[11px] text-slate-500">
                {asset.employeeCode} — {asset.employeeName}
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
        ) : (
          <div className="space-y-4 text-xs text-slate-700">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 leading-relaxed">
              <div className="text-center text-sm font-extrabold uppercase text-[#16115E]">
                {asset.companyName}
              </div>
              <div className="text-center text-[11px] font-bold uppercase tracking-wider text-[#3730AA]">
                {docModalType === 'signoff'
                  ? 'IT Equipment Handover & Custody Acknowledgement'
                  : 'IT Equipment Return & Clearance Certificate'}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
                <div>
                  <strong>Asset Tag:</strong> {asset.computerTag}
                </div>
                <div>
                  <strong>Device:</strong> {asset.brandName} {asset.modelName}
                </div>
                <div>
                  <strong>Employee:</strong> {asset.employeeName}
                </div>
                <div>
                  <strong>ID / Dept:</strong> {asset.employeeCode} / {asset.sectionName}
                </div>
              </div>

              <p className="mt-3 text-[11px] text-slate-600">
                {docModalType === 'signoff'
                  ? 'I acknowledge receipt of the above company IT asset in good working condition and agree to comply with company IT security policies.'
                  : 'This certifies that the above IT asset has been returned to the IT Department and inspected for physical and data clearance.'}
              </p>

              <div className="mt-8 flex justify-between border-t border-dashed border-slate-300 pt-2 text-[11px] font-semibold text-slate-500">
                <span>Employee Signature</span>
                <span>IT Department Authority</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#3730AA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16115E]"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Form
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <ConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteAsset}
        isPending={isPending}
        title="Delete Computer Asset"
        message={`Are you sure you want to permanently delete "${asset.computerTag}" (${asset.computerName}) and all of its lifecycle logs?`}
      />
    </div>
  );
}