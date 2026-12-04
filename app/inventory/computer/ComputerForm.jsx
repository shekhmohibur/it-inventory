'use client';

import { useState, useTransition, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  IdCard,
  Cpu,
  Network,
  CalendarClock,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { useToast } from '@/app/components/ui/ToastProvider';
import {
  createComputer,
  updateComputer,
} from '@/app/actions/computerActions';

const COMPUTER_TYPES = ['Desktop', 'Laptop', 'Server', 'Workstation', 'All-in-One'];
const DISK_TYPES = ['NVMe SSD', 'SATA SSD', 'HDD', 'NVMe + HDD', 'SSD + HDD'];
const DISPLAY_SIZES = [
  'No Monitor',
  '13.3-inch',
  '14-inch',
  '15.6-inch',
  '17.3-inch',
  '19-inch',
  '21.5-inch',
  '22-inch',
  '23.8-inch',
  '24-inch',
  '27-inch',
  '32-inch',
];

export default function ComputerForm({
  initialData = null,
  options,
}) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();
  const [selectedSectionId, setSelectedSectionId] = useState(
    initialData?.sectionId ? String(initialData.sectionId) : ''
  );

  // Filter employees belonging to the selected section (or show all if none selected)
  const filteredEmployees = useMemo(() => {
    if (!selectedSectionId) return options.employees;
    const matched = options.employees.filter(
      (e) => String(e.sectionId) === String(selectedSectionId)
    );
    return matched.length > 0 ? matched : options.employees;
  }, [options.employees, selectedSectionId]);

  const handleSubmit = (formData) => {
    startTransition(async () => {
      const res = initialData
        ? await updateComputer(initialData.id, formData)
        : await createComputer(formData);

      if (res?.error) {
        toast.error('Validation Error', res.error);
        return;
      }

      toast.success(
        initialData ? 'Computer Updated' : 'Computer Added',
        `${formData.get('computerTag')} has been saved.`
      );
      router.push('/inventory/computer');
    });
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15';
  const labelClass = 'mb-1.5 block text-xs font-semibold text-[#16115E]';

  return (
    <form action={handleSubmit} className="space-y-5">
      {/* Top Right Back Button */}
      <div className="flex justify-end">
        <Link
          href="/inventory/computer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to List
        </Link>
      </div>

      {/* CARD 1: IDENTITY & PLACEMENT */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <IdCard className="h-4 w-4 text-[#3730AA]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
            Identity & Placement
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Section * */}
          <div>
            <label className={labelClass}>
              Section <span className="text-[#FF653F]">*</span>
            </label>
            <select
              name="sectionId"
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              required
              className={inputClass}
            >
              <option value="" disabled>
                Select option...
              </option>
              {options.sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.name} ({sec.companyShort} - {sec.departmentName})
                </option>
              ))}
            </select>
          </div>

          {/* Employee * */}
          <div>
            <label className={labelClass}>
              Employee <span className="text-[#FF653F]">*</span>
            </label>
            <select
              name="employeeId"
              defaultValue={initialData?.employeeId || ''}
              required
              className={inputClass}
            >
              <option value="" disabled>
                Select option...
              </option>
              {filteredEmployees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.employeeCode} — {emp.name}
                </option>
              ))}
            </select>
          </div>

          {/* Computer Tag * */}
          <div>
            <label className={labelClass}>
              Computer Tag <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="computerTag"
              defaultValue={initialData?.computerTag || ''}
              placeholder="e.g., KKL-2021#S001"
              required
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-slate-400">e.g., KKL-2021#S001</p>
          </div>

          {/* Computer Name * */}
          <div>
            <label className={labelClass}>
              Computer Name <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="computerName"
              defaultValue={initialData?.computerName || ''}
              placeholder="e.g., S001"
              required
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* CARD 2: HARDWARE SPECIFICATIONS */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Cpu className="h-4 w-4 text-[#3730AA]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
            Hardware Specifications
          </h2>
        </div>

        {/* Row 1: 4 Columns */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass}>Computer Type</label>
            <select
              name="computerType"
              defaultValue={initialData?.computerType || 'Desktop'}
              className={inputClass}
            >
              {COMPUTER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Brand</label>
            <select
              name="brandId"
              defaultValue={initialData?.brandId || ''}
              className={inputClass}
            >
              <option value="">Select option...</option>
              {options.brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Model</label>
            <select
              name="modelId"
              defaultValue={initialData?.modelId || ''}
              className={inputClass}
            >
              <option value="">Select option...</option>
              {options.models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Disk Type</label>
            <select
              name="diskType"
              defaultValue={initialData?.diskType || ''}
              className={inputClass}
            >
              <option value="">Select option...</option>
              {DISK_TYPES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2: 4 Columns */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass}>Generation</label>
            <select
              name="generationId"
              defaultValue={initialData?.generationId || ''}
              className={inputClass}
            >
              <option value="">Select option...</option>
              {options.generations.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>BIOS / Serial No.</label>
            <input
              name="biosSerialNo"
              defaultValue={initialData?.biosSerialNo || ''}
              placeholder="Enter BIOS or Serial Number"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>CPU / Processor</label>
            <select
              name="processorId"
              defaultValue={initialData?.processorId || ''}
              className={inputClass}
            >
              <option value="">Select option...</option>
              {options.processors.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Motherboard</label>
            <select
              name="motherboardId"
              defaultValue={initialData?.motherboardId || ''}
              className={inputClass}
            >
              <option value="">Select option...</option>
              {options.motherboards.map((mb) => (
                <option key={mb.id} value={mb.id}>
                  {mb.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 3: 5 Columns */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className={labelClass}>RAM</label>
            <select
              name="ramId"
              defaultValue={initialData?.ramId || ''}
              className={inputClass}
            >
              <option value="">Select option...</option>
              {options.rams.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Storage Size</label>
            <select
              name="storageId"
              defaultValue={initialData?.storageId || ''}
              className={inputClass}
            >
              <option value="">Select option...</option>
              {options.storages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>GPU / Graphics</label>
            <select
              name="gpuId"
              defaultValue={initialData?.gpuId || ''}
              className={inputClass}
            >
              <option value="">Select option...</option>
              {options.gpus.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Power Supply</label>
            <select
              name="psuId"
              defaultValue={initialData?.psuId || ''}
              className={inputClass}
            >
              <option value="">Select option...</option>
              {options.psus.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Display Size</label>
            <select
              name="displaySize"
              defaultValue={initialData?.displaySize || ''}
              className={inputClass}
            >
              <option value="">Select option...</option>
              {DISPLAY_SIZES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* CARD 3: NETWORK & ACCESS */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Network className="h-4 w-4 text-[#3730AA]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
              Network & Access
            </h2>
          </div>
          <span className="rounded bg-[#FF653F]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FF653F]">
            Sensitive Data
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass}>IP Address</label>
            <input
              name="ipAddress"
              defaultValue={initialData?.ipAddress || ''}
              placeholder="e.g., 192.168.10.199"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Mac Address</label>
            <input
              name="macAddress"
              defaultValue={initialData?.macAddress || ''}
              placeholder="e.g., 00:1A:2B:3C:4D:5E"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>AnyDesk ID</label>
            <input
              name="anydeskId"
              defaultValue={initialData?.anydeskId || ''}
              placeholder="e.g., 123 456 789"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Login Password</label>
            <input
              name="loginPassword"
              defaultValue={initialData?.loginPassword || ''}
              placeholder="Enter login password"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* CARD 4: LIFECYCLE & PROCUREMENT */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <CalendarClock className="h-4 w-4 text-[#3730AA]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
            Lifecycle & Procurement
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass}>Purchase Date</label>
            <input
              name="purchaseDate"
              type="date"
              defaultValue={initialData?.purchaseDate || ''}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Warranty Day</label>
            <input
              name="warrantyDays"
              type="number"
              min="0"
              defaultValue={initialData?.warrantyDays ?? ''}
              placeholder="e.g., 365"
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Duration in days (e.g., 365)
            </p>
          </div>

          <div>
            <label className={labelClass}>Purchase Invoice No.</label>
            <input
              name="purchaseInvoiceNo"
              defaultValue={initialData?.purchaseInvoiceNo || ''}
              placeholder="Invoice reference"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Status</label>
            <select
              name="status"
              defaultValue={initialData?.status || 'running'}
              className={inputClass}
            >
              <option value="running">Running</option>
              <option value="standby">Standby</option>
              <option value="in_repair">In Repair</option>
              <option value="damaged">Damaged</option>
              <option value="retired">Retired</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label className={labelClass}>Remarks</label>
            <textarea
              name="remarks"
              rows={3}
              defaultValue={initialData?.remarks || ''}
              placeholder="Enter general asset remarks. For hardware swaps, use the Hardware Change Log."
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Bottom Submit Bar */}
      <div className="flex items-center justify-end gap-3 pt-1">
        <Link
          href="/inventory/computer"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Discard Changes
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF653F] px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#e5532f] disabled:opacity-50"
        >
          <Check className="h-4 w-4" />
          {isPending
            ? 'Saving...'
            : initialData
            ? 'Update Asset'
            : 'Save Asset'}
        </button>
      </div>
    </form>
  );
}