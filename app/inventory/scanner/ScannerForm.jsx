'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ScanLine, ArrowLeft, Check } from 'lucide-react';
import { useToast } from '@/app/components/ui/ToastProvider';
import { createScanner, updateScanner } from '@/app/actions/scannerActions';

const SCANNER_TYPES = [
  'Flatbed Scanner',
  'Sheet-Fed Document Scanner',
  'Handheld Barcode Scanner',
  '2D Omni-Directional Barcode Scanner',
  'Portable / Wireless Scanner',
  'ID / Card Scanner',
  'High-Speed Production Scanner',
];

export default function ScannerForm({ initialData = null, options }) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData) => {
    startTransition(async () => {
      const res = initialData
        ? await updateScanner(initialData.id, formData)
        : await createScanner(formData);

      if (res?.error) {
        toast.error('Validation Error', res.error);
        return;
      }

      toast.success(
        initialData ? 'Scanner Updated' : 'Scanner Created',
        `${formData.get('scannerTag')} has been saved.`
      );
      router.push('/inventory/scanner');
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
          href="/inventory/scanner"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to List
        </Link>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
          <ScanLine className="h-4 w-4 text-[#3730AA]" />
          <h2 className="text-xs font-bold tracking-wide text-[#16115E]">
            Scanner Details
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Scanner Asset Tag * */}
          <div>
            <label className={labelClass}>
              Scanner Asset Tag <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="scannerTag"
              defaultValue={initialData?.scannerTag || ''}
              placeholder="e.g., KKL-0000#E000"
              required
              className={inputClass}
            />
            <p className={hintClass}>Unique asset tag (e.g., KKL-0000#E000)</p>
          </div>

          {/* Scanner Name * */}
          <div>
            <label className={labelClass}>
              Scanner Name <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="scannerName"
              defaultValue={initialData?.scannerName || ''}
              placeholder="Enter scanner name"
              required
              className={inputClass}
            />
          </div>

          {/* Assigned Section */}
          <div>
            <label className={labelClass}>Assigned Section</label>
            <select
              name="sectionId"
              defaultValue={initialData?.sectionId || ''}
              className={inputClass}
            >
              <option value="">---------</option>
              {options.sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.name} ({sec.companyShort} - {sec.departmentName})
                </option>
              ))}
            </select>
            <p className={hintClass}>Assigned section</p>
          </div>

          {/* Scanner Type */}
          <div>
            <label className={labelClass}>Scanner Type</label>
            <select
              name="scannerType"
              defaultValue={initialData?.scannerType || ''}
              className={inputClass}
            >
              <option value="">---------</option>
              {SCANNER_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Brand */}
          <div>
            <label className={labelClass}>Brand</label>
            <select
              name="brandId"
              defaultValue={initialData?.brandId || ''}
              className={inputClass}
            >
              <option value="">---------</option>
              {options.brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <p className={hintClass}>Assigned Brand</p>
          </div>

          {/* Hardware Model */}
          <div>
            <label className={labelClass}>Hardware Model</label>
            <select
              name="modelId"
              defaultValue={initialData?.modelId || ''}
              className={inputClass}
            >
              <option value="">---------</option>
              {options.models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <p className={hintClass}>Assigned Model</p>
          </div>

          {/* Date of Purchase */}
          <div>
            <label className={labelClass}>Date of Purchase</label>
            <input
              name="purchaseDate"
              type="date"
              defaultValue={initialData?.purchaseDate || ''}
              className={inputClass}
            />
          </div>

          {/* Invoice or PO Number */}
          <div>
            <label className={labelClass}>Invoice or PO Number</label>
            <input
              name="purchaseInvoiceNo"
              defaultValue={initialData?.purchaseInvoiceNo || ''}
              placeholder="Invoice or PO Number"
              className={inputClass}
            />
            <p className={hintClass}>Invoice or PO number</p>
          </div>

          {/* Warranty Period (Days) * */}
          <div>
            <label className={labelClass}>
              Warranty Period (Days) <span className="text-[#FF653F]">*</span>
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

          {/* Operational Status */}
          <div>
            <label className={labelClass}>Operational Status</label>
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

          {/* Additional Remarks */}
          <div className="md:col-span-2">
            <label className={labelClass}>Additional Remarks</label>
            <textarea
              name="remarks"
              rows={3}
              defaultValue={initialData?.remarks || ''}
              placeholder="Any additional notes or hardware issues..."
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 pt-1">
        <Link
          href="/inventory/scanner"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Discard Changes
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
            ? 'Update Scanner'
            : 'Create Scanner'}
        </button>
      </div>
    </form>
  );
}