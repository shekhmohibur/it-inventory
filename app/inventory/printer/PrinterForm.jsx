'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  MapPin,
  Cpu,
  FileText,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { useToast } from '@/app/components/ui/ToastProvider';
import { createPrinter, updatePrinter } from '@/app/actions/printerActions';

const PRINTER_TYPES = [
  'Laser Printer',
  'Thermal Barcode Printer',
  'Inkjet / Tank Printer',
  'Multifunction (MFP)',
  'Dot Matrix Printer',
  'Label / Receipt Printer',
  'Plotter / Wide Format',
];

export default function PrinterForm({ initialData = null, options }) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData) => {
    startTransition(async () => {
      const res = initialData
        ? await updatePrinter(initialData.id, formData)
        : await createPrinter(formData);

      if (res?.error) {
        toast.error('Validation Error', res.error);
        return;
      }

      toast.success(
        initialData ? 'Printer Updated' : 'Printer Added',
        `${formData.get('printerTag')} has been saved.`
      );
      router.push('/inventory/printer');
    });
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15';
  const labelClass =
    'mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#16115E]';
  const hintClass = 'mt-1 text-[11px] text-slate-400';

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="flex justify-end">
        <Link
          href="/inventory/printer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to List
        </Link>
      </div>

      {/* Main Unified Form Card */}
      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-2xs">
        {/* 1. IDENTITY & PLACEMENT */}
        <section className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#3730AA]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
              Identity & Placement
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className={labelClass}>Section</label>
              <select
                name="sectionId"
                defaultValue={initialData?.sectionId || ''}
                className={inputClass}
              >
                <option value="">Select option...</option>
                {options.sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.name} ({sec.companyShort} - {sec.departmentName})
                  </option>
                ))}
              </select>
              <p className={hintClass}>Assigned section</p>
            </div>

            <div>
              <label className={labelClass}>
                Printer Tag <span className="text-[#FF653F]">*</span>
              </label>
              <input
                name="printerTag"
                defaultValue={initialData?.printerTag || ''}
                placeholder="e.g., KKL-0000#E000"
                required
                className={inputClass}
              />
              <p className={hintClass}>Unique asset tag (e.g., KKL-0000#E000)</p>
            </div>

            <div>
              <label className={labelClass}>
                Printer Name <span className="text-[#FF653F]">*</span>
              </label>
              <input
                name="printerName"
                defaultValue={initialData?.printerName || ''}
                placeholder="e.g., Accounts HP LaserJet"
                required
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* 2. NETWORK & HARDWARE SPECS */}
        <section className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[#3730AA]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
              Network & Hardware Specs
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className={labelClass}>Printer IP Address</label>
              <input
                name="printerIpAddress"
                defaultValue={initialData?.printerIpAddress || ''}
                placeholder="e.g., 192.168.10.50"
                className={inputClass}
              />
              <p className={hintClass}>Printer IP Address on the network</p>
            </div>

            <div>
              <label className={labelClass}>Printer Type</label>
              <select
                name="printerType"
                defaultValue={initialData?.printerType || ''}
                className={inputClass}
              >
                <option value="">Select option...</option>
                {PRINTER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Printer Brand</label>
              <select
                name="brandId"
                defaultValue={initialData?.brandId || ''}
                className={inputClass}
              >
                <option value="">Select option...</option>
                {options.brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <p className={hintClass}>Assigned Brand</p>
            </div>

            <div>
              <label className={labelClass}>Printer Model</label>
              <select
                name="modelId"
                defaultValue={initialData?.modelId || ''}
                className={inputClass}
              >
                <option value="">Select option...</option>
                {options.models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <p className={hintClass}>Assigned Model</p>
            </div>

            <div>
              <label className={labelClass}>Toner / Cartridge Model</label>
              <input
                name="tonerModel"
                defaultValue={initialData?.tonerModel || ''}
                placeholder="e.g., HP 85A / Canon 325"
                className={inputClass}
              />
              <p className={hintClass}>Toner or Cartridge Model (e.g., HP 85A)</p>
            </div>
          </div>
        </section>

        {/* 3. LIFECYCLE & PROCUREMENT */}
        <section className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#3730AA]" />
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
              <label className={labelClass}>
                Warranty Days <span className="text-[#FF653F]">*</span>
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

            <div>
              <label className={labelClass}>Purchase Invoice Number</label>
              <input
                name="purchaseInvoiceNo"
                defaultValue={initialData?.purchaseInvoiceNo || ''}
                placeholder="Invoice #"
                className={inputClass}
              />
              <p className={hintClass}>Invoice or PO number</p>
            </div>

            <div>
              <label className={labelClass}>
                Status <span className="text-[#FF653F]">*</span>
              </label>
              <select
                name="status"
                defaultValue={initialData?.status || 'running'}
                required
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
                placeholder="Add any deployment notes here..."
                className={inputClass}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-1">
        <Link
          href="/inventory/printer"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Discard Changes
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3730AA] px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#16115E] disabled:opacity-50"
        >
          <Check className="h-4 w-4" />
          {isPending
            ? 'Saving...'
            : initialData
            ? 'Update Printer'
            : 'Save Printer'}
        </button>
      </div>
    </form>
  );
}