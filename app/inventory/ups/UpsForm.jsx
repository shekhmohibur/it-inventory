'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Check } from 'lucide-react';
import { useToast } from '@/app/components/ui/ToastProvider';

const UPS_TYPES = [
  'Offline',
  'Online',
  'Line-Interactive',
  'Industrial / Rackmount',
  'IPS / Inverter',
];

const UPS_CAPACITIES = [
  '650VA',
  '800VA',
  '1000VA',
  '1200VA',
  '1500VA',
  '2000VA',
  '3000VA',
  '5000VA',
  '6000VA',
  '10KVA',
  '20KVA',
];

export default function UpsForm({ initialData = null, options }) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData) => {
    startTransition(async () => {
      const res = initialData
        ? await updateUps(initialData.id, formData)
        : await createUps(formData);

      if (res?.error) {
        toast.error('Validation Error', res.error);
        return;
      }

      toast.success(
        initialData ? 'UPS Updated' : 'UPS Created',
        `${formData.get('upsTag')} has been saved.`
      );
      router.push('/inventory/ups');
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
          href="/inventory/ups"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to List
        </Link>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Section */}
          <div>
            <label className={labelClass}>Section</label>
            <select
              name="sectionId"
              defaultValue={initialData?.sectionId || ''}
              className={inputClass}
            >
              <option value="">Search to select...</option>
              {options.sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.name} ({sec.companyShort} - {sec.departmentName})
                </option>
              ))}
            </select>
            <p className={hintClass}>Assigned section</p>
          </div>

          {/* Ups tag * */}
          <div>
            <label className={labelClass}>
              Ups tag <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="upsTag"
              defaultValue={initialData?.upsTag || ''}
              placeholder="e.g., KKL-0000#U000"
              required
              className={inputClass}
            />
            <p className={hintClass}>Unique asset tag (e.g., KKL-0000#U000)</p>
          </div>

          {/* Ups name * */}
          <div>
            <label className={labelClass}>
              Ups name <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="upsName"
              defaultValue={initialData?.upsName || ''}
              placeholder="e.g., U001"
              required
              className={inputClass}
            />
          </div>

          {/* Assigned to (Computer / Employee) */}
          <div>
            <label className={labelClass}>Assigned to</label>
            <select
              name="computerId"
              defaultValue={initialData?.computerId || ''}
              className={inputClass}
            >
              <option value="">Search to select...</option>
              {options.computers.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  {comp.computerTag} — {comp.computerName} ({comp.employeeName})
                </option>
              ))}
            </select>
          </div>

          {/* Ups type */}
          <div>
            <label className={labelClass}>Ups type</label>
            <select
              name="upsType"
              defaultValue={initialData?.upsType || 'Offline'}
              className={inputClass}
            >
              {UPS_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Ups brand */}
          <div>
            <label className={labelClass}>Ups brand</label>
            <select
              name="brandId"
              defaultValue={initialData?.brandId || ''}
              className={inputClass}
            >
              <option value="">Search to select...</option>
              {options.brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Ups model */}
          <div>
            <label className={labelClass}>Ups model</label>
            <select
              name="modelId"
              defaultValue={initialData?.modelId || ''}
              className={inputClass}
            >
              <option value="">Search to select...</option>
              {options.models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Ups capacity */}
          <div>
            <label className={labelClass}>Ups capacity</label>
            <select
              name="upsCapacity"
              defaultValue={initialData?.upsCapacity || ''}
              className={inputClass}
            >
              <option value="">---------</option>
              {UPS_CAPACITIES.map((cap) => (
                <option key={cap} value={cap}>
                  {cap}
                </option>
              ))}
            </select>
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
              <option value="scrapped">Scrapped</option>
            </select>
          </div>

          {/* Remarks */}
          <div className="md:col-span-2">
            <label className={labelClass}>Remarks</label>
            <textarea
              name="remarks"
              rows={3}
              defaultValue={initialData?.remarks || ''}
              placeholder="Optional remarks..."
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 pt-1">
        <Link
          href="/inventory/ups"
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
          {isPending ? 'Saving...' : initialData ? 'Update UPS' : 'Save UPS'}
        </button>
      </div>
    </form>
  );
}