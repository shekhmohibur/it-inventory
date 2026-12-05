'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  IdCard,
  Router,
  KeyRound,
  CalendarClock,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { useToast } from '@/app/components/ui/ToastProvider';
import { createRouter, updateRouter } from '@/app/actions/routerActions';

const ROUTER_TYPES = [
  'Wireless Router',
  'Access Point',
  'Core Router',
  'Mesh Node',
  'Load Balancer',
  'Firewall / Gateway',
  'Pocket / LTE Router',
];

export default function RouterForm({ initialData = null, options }) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData) => {
    startTransition(async () => {
      const res = initialData
        ? await updateRouter(initialData.id, formData)
        : await createRouter(formData);

      if (res?.error) {
        toast.error('Validation Error', res.error);
        return;
      }

      toast.success(
        initialData ? 'Router Updated' : 'Router Added',
        `${formData.get('routerTag')} has been saved.`
      );
      router.push('/inventory/router');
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
          href="/inventory/router"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to List
        </Link>
      </div>

      {/* 1. IDENTITY & PLACEMENT */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <IdCard className="h-4 w-4 text-[#3730AA]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
            Identity & Placement
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className={labelClass}>
              Section <span className="text-[#FF653F]">*</span>
            </label>
            <select
              name="sectionId"
              defaultValue={initialData?.sectionId || ''}
              required
              className={inputClass}
            >
              <option value="" disabled>
                ---------
              </option>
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
              Router Tag <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="routerTag"
              defaultValue={initialData?.routerTag || ''}
              placeholder="e.g., KKL-0000#R023"
              required
              className={inputClass}
            />
            <p className={hintClass}>Unique asset tag (e.g., KKL-0000#R023)</p>
          </div>

          <div>
            <label className={labelClass}>
              Router Name <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="routerName"
              defaultValue={initialData?.routerName || ''}
              placeholder="e.g., R023"
              required
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* 2. NETWORK & HARDWARE SPECS */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Router className="h-4 w-4 text-[#3730AA]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
            Network & Hardware Specs
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelClass}>Router IP Address</label>
            <input
              name="routerIpAddress"
              defaultValue={initialData?.routerIpAddress || ''}
              placeholder="e.g., 192.168.10.41"
              className={inputClass}
            />
            <p className={hintClass}>Router IP Address (e.g., 192.168.10.41)</p>
          </div>

          <div>
            <label className={labelClass}>Routing IP Address</label>
            <input
              name="routingIpAddress"
              defaultValue={initialData?.routingIpAddress || ''}
              placeholder="e.g., 192.168.10.01"
              className={inputClass}
            />
            <p className={hintClass}>Routing IP Address (e.g., 192.168.10.01)</p>
          </div>

          <div>
            <label className={labelClass}>
              Router MAC Address <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="routerMacAddress"
              defaultValue={initialData?.routerMacAddress || ''}
              placeholder="e.g., D8:44:89:C6:5D:38"
              required
              className={inputClass}
            />
            <p className={hintClass}>
              Router MAC Address (e.g., D8:44:89:C6:5D:38)
            </p>
          </div>

          <div>
            <label className={labelClass}>Router Type</label>
            <select
              name="routerType"
              defaultValue={initialData?.routerType || ''}
              className={inputClass}
            >
              <option value="">---------</option>
              {ROUTER_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Router Brand</label>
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

          <div>
            <label className={labelClass}>Router Model</label>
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
        </div>
      </section>

      {/* 3. CREDENTIALS */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#3730AA]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#16115E]">
              Credentials
            </h2>
          </div>
          <span className="rounded bg-[#FF653F]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FF653F]">
            Sensitive Data
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass}>WiFi Name</label>
            <input
              name="wifiName"
              defaultValue={initialData?.wifiName || ''}
              placeholder="SSID / WiFi Name"
              className={inputClass}
            />
            <p className={hintClass}>SSID / WiFi Name</p>
          </div>

          <div>
            <label className={labelClass}>WiFi Password</label>
            <input
              name="wifiPassword"
              defaultValue={initialData?.wifiPassword || ''}
              placeholder="WiFi Password"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Admin Username</label>
            <input
              name="adminUsername"
              defaultValue={initialData?.adminUsername || ''}
              placeholder="Admin Username"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Admin Password</label>
            <input
              name="adminPassword"
              defaultValue={initialData?.adminPassword || ''}
              placeholder="Admin Password"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* 4. LIFECYCLE & PROCUREMENT */}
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
              placeholder="Add any notes here..."
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 pt-1">
        <Link
          href="/inventory/router"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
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
            ? 'Update Router'
            : 'Save Router'}
        </button>
      </div>
    </form>
  );
}