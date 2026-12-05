'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Fingerprint, ArrowLeft, Check } from 'lucide-react';
import { useToast } from '@/app/components/ui/ToastProvider';
import { createMachine, updateMachine } from '@/app/actions/machineActions';

const GENDER_OPTIONS = ['Any Use', 'Male Use', 'Female Use'];
const MACHINE_TYPES = [
  'Attendance',
  'Access Control',
  'Attendance & Access Control',
  'Face Recognition Terminal',
  'RFID / Card Terminal',
];

export default function MachineForm({ initialData = null, options }) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData) => {
    startTransition(async () => {
      const res = initialData
        ? await updateMachine(initialData.id, formData)
        : await createMachine(formData);

      if (res?.error) {
        toast.error('Validation Error', res.error);
        return;
      }

      toast.success(
        initialData ? 'Machine Updated' : 'Machine Saved',
        `${formData.get('machineTag')} has been saved.`
      );
      router.push('/inventory/machine');
    });
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15';
  const labelClass = 'mb-1.5 block text-xs font-semibold text-[#16115E]';
  const hintClass = 'mt-1 text-[11px] text-slate-400';

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="flex justify-end">
        <Link
          href="/inventory/machine"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to List
        </Link>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FFC85C]/30 text-[#16115E]">
            <Fingerprint className="h-4 w-4" />
          </div>
          <h2 className="text-xs font-bold tracking-wide text-[#16115E]">
            Asset Details
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Punch machine tag * */}
          <div>
            <label className={labelClass}>
              Punch machine tag <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="machineTag"
              defaultValue={initialData?.machineTag || ''}
              placeholder="e.g., KKL-0000#P000"
              required
              className={inputClass}
            />
            <p className={hintClass}>Unique asset tag (e.g., KKL-0000#P000)</p>
          </div>

          {/* Punch machine name * */}
          <div>
            <label className={labelClass}>
              Punch machine name <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="machineName"
              defaultValue={initialData?.machineName || ''}
              placeholder="Enter machine name"
              required
              className={inputClass}
            />
          </div>

          {/* Section */}
          <div>
            <label className={labelClass}>Section</label>
            <select
              name="sectionId"
              defaultValue={initialData?.sectionId || ''}
              className={inputClass}
            >
              <option value="">Search and select...</option>
              {options.sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.name} ({sec.companyShort} - {sec.departmentName})
                </option>
              ))}
            </select>
            <p className={hintClass}>Assigned section</p>
          </div>

          {/* Location */}
          <div>
            <label className={labelClass}>Location</label>
            <input
              name="location"
              defaultValue={initialData?.location || ''}
              placeholder="Physical installation location"
              className={inputClass}
            />
            <p className={hintClass}>Physical installation location</p>
          </div>

          {/* Gender */}
          <div>
            <label className={labelClass}>Gender</label>
            <select
              name="gender"
              defaultValue={initialData?.gender || 'Any Use'}
              className={inputClass}
            >
              {GENDER_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <p className={hintClass}>Target users if separated by gender</p>
          </div>

          {/* Punch machine type */}
          <div>
            <label className={labelClass}>Punch machine type</label>
            <select
              name="machineType"
              defaultValue={initialData?.machineType || 'Attendance'}
              className={inputClass}
            >
              {MACHINE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Punch machine brand */}
          <div>
            <label className={labelClass}>Punch machine brand</label>
            <select
              name="brandId"
              defaultValue={initialData?.brandId || ''}
              className={inputClass}
            >
              <option value="">Search and select...</option>
              {options.brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Punch machine model */}
          <div>
            <label className={labelClass}>Punch machine model</label>
            <select
              name="modelId"
              defaultValue={initialData?.modelId || ''}
              className={inputClass}
            >
              <option value="">Search and select...</option>
              {options.models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Punch machine serial */}
          <div>
            <label className={labelClass}>Punch machine serial</label>
            <input
              name="serialNumber"
              defaultValue={initialData?.serialNumber || ''}
              placeholder="Enter device serial number"
              className={inputClass}
            />
          </div>

          {/* Punch machine ip */}
          <div>
            <label className={labelClass}>Punch machine ip</label>
            <input
              name="ipAddress"
              defaultValue={initialData?.ipAddress || ''}
              placeholder="e.g., 192.168.1.100"
              className={inputClass}
            />
            <p className={hintClass}>Network IP Address of the machine</p>
          </div>

          {/* Purchase date */}
          <div>
            <label className={labelClass}>Purchase date</label>
            <input
              name="purchaseDate"
              type="date"
              defaultValue={initialData?.purchaseDate || ''}
              className={inputClass}
            />
          </div>

          {/* Purchase invoice */}
          <div>
            <label className={labelClass}>Purchase invoice</label>
            <input
              name="purchaseInvoiceNo"
              defaultValue={initialData?.purchaseInvoiceNo || ''}
              placeholder="Invoice or PO number"
              className={inputClass}
            />
            <p className={hintClass}>Invoice or PO number</p>
          </div>

          {/* Warranty days * */}
          <div>
            <label className={labelClass}>
              Warranty days <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="warrantyDays"
              type="number"
              min="0"
              defaultValue={initialData?.warrantyDays ?? 0}
              required
              className={inputClass}
            />
            <p className={hintClass}>Warranty period in days</p>
          </div>

          {/* Status */}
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

          {/* Remarks */}
          <div className="md:col-span-3">
            <label className={labelClass}>Remarks</label>
            <textarea
              name="remarks"
              rows={3}
              defaultValue={initialData?.remarks || ''}
              placeholder="Enter any additional remarks here..."
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 pt-1">
        <Link
          href="/inventory/machine"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFC85C] px-5 py-2 text-xs font-bold text-[#16115E] shadow-xs transition hover:bg-[#f5bc48] disabled:opacity-50"
        >
          <Check className="h-4 w-4" />
          {isPending
            ? 'Saving...'
            : initialData
            ? 'Update Machine'
            : 'Save Machine'}
        </button>
      </div>
    </form>
  );
}