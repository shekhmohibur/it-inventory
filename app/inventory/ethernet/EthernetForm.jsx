'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Server, ArrowLeft, Check } from 'lucide-react';
import { useToast } from '@/app/components/ui/ToastProvider';
import { createEthernet, updateEthernet } from '@/app/actions/ethernetActions';

const ETHERNET_TYPES = [
  'Network Switch',
  'Network Switch PoE',
  'Managed Layer 2 Switch',
  'Managed Layer 3 Switch',
  'Core Fiber Switch',
  'Unmanaged Desktop Switch',
  'Media Converter / Hub',
];

export default function EthernetForm({ initialData = null, options }) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData) => {
    startTransition(async () => {
      const res = initialData
        ? await updateEthernet(initialData.id, formData)
        : await createEthernet(formData);

      if (res?.error) {
        toast.error('Validation Error', res.error);
        return;
      }

      toast.success(
        initialData ? 'Switch Updated' : 'Switch Created',
        `${formData.get('ethernetTag')} has been saved.`
      );
      router.push('/inventory/ethernet');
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
          href="/inventory/ethernet"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to List
        </Link>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Server className="h-4 w-4 text-[#3730AA]" />
          <h2 className="text-xs font-bold tracking-wide text-[#16115E]">
            Switch Details
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Ethernet tag * */}
          <div>
            <label className={labelClass}>
              Ethernet tag <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="ethernetTag"
              defaultValue={initialData?.ethernetTag || ''}
              placeholder="e.g., KKL-0000#E000"
              required
              className={inputClass}
            />
            <p className={hintClass}>Unique asset tag (e.g., KKL-0000#E000)</p>
          </div>

          {/* Ethernet name * */}
          <div>
            <label className={labelClass}>
              Ethernet name <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="ethernetName"
              defaultValue={initialData?.ethernetName || ''}
              placeholder="e.g., Main Server Room Switch"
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
              <option value="">---------</option>
              {options.sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.name} ({sec.companyShort} - {sec.departmentName})
                </option>
              ))}
            </select>
            <p className={hintClass}>Assigned section</p>
          </div>

          {/* Ethernet type */}
          <div>
            <label className={labelClass}>Ethernet type</label>
            <select
              name="ethernetType"
              defaultValue={initialData?.ethernetType || ''}
              className={inputClass}
            >
              <option value="">---------</option>
              {ETHERNET_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Ethernet brand */}
          <div>
            <label className={labelClass}>Ethernet brand</label>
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

          {/* Ethernet model */}
          <div>
            <label className={labelClass}>Ethernet model</label>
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

          {/* Ethernet ports */}
          <div>
            <label className={labelClass}>Ethernet ports</label>
            <input
              name="ethernetPorts"
              type="number"
              min="1"
              defaultValue={initialData?.ethernetPorts ?? 24}
              placeholder="24"
              className={inputClass}
            />
            <p className={hintClass}>Number of ports (if applicable)</p>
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
          <div className="md:col-span-2">
            <label className={labelClass}>Remarks</label>
            <textarea
              name="remarks"
              rows={3}
              defaultValue={initialData?.remarks || ''}
              placeholder="Additional notes..."
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 pt-1">
        <Link
          href="/inventory/ethernet"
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
            ? 'Update Switch'
            : 'Create Switch'}
        </button>
      </div>
    </form>
  );
}