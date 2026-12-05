'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  Shield,
  ArrowLeft,
  Tag,
  Printer,
  Fingerprint,
  CheckCircle2,
  MapPin,
  Wrench,
  FileText,
  Upload,
  History,
  FileDown,
  Trash2,
} from 'lucide-react';
import Modal from '@/app/components/ui/Modal';
import { useToast } from '@/app/components/ui/ToastProvider';
import {
  addMachineMaintenance,
  uploadMachineDocument,
  deleteMachineDocument,
} from '@/app/actions/machineDetailActions';

const statusLabels = {
  running: 'Running',
  standby: 'Standby',
  in_repair: 'In Repair',
  damaged: 'Damaged',
  retired: 'Retired',
};

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatDateTime(ts) {
  if (!ts) return 'N/A';
  const d = ts instanceof Date ? ts : new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  const datePart = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('en-GB', { hour12: false });
  return `${datePart} ${timePart}`;
}

export default function MachineDetailView({
  machine,
  maintenanceLogs,
  documents,
  auditHistory,
}) {
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const [stickerOpen, setStickerOpen] = useState(false);
  const [maintOpen, setMaintOpen] = useState(false);
  const [docOpen, setDocOpen] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const handleMaintSubmit = (formData) => {
    startTransition(async () => {
      const res = await addMachineMaintenance(formData);
      if (res?.error) {
        toast.error('Validation Error', res.error);
        return;
      }
      toast.success('Maintenance Logged', 'Upkeep record added to trail.');
      setMaintOpen(false);
    });
  };

  const handleDocSubmit = (formData) => {
    startTransition(async () => {
      const res = await uploadMachineDocument(formData);
      if (res?.error) {
        toast.error('Upload Error', res.error);
        return;
      }
      toast.success('Document Uploaded', 'Compliance evidence attached.');
      setDocOpen(false);
    });
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15';
  const labelClass =
    'mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500';

  const brandAndModel = [machine.brandName, machine.modelName]
    .filter(Boolean)
    .join(' — ');

  return (
    <div className="space-y-4">
      {/* TOP TITLE & ACTION HEADER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3730AA]/10 text-[#3730AA]">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-[#16115E]">
              Audit &amp; Lifecycle Trail
            </h1>
            <p className="text-xs font-medium text-slate-500">
              {machine.machineTag}{' '}
              <span className="text-slate-300">•</span> {machine.machineName}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Link
            href="/inventory/machine"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to List
          </Link>

          <button
            type="button"
            onClick={() => setStickerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#3730AA]/25 bg-[#3730AA]/10 px-3 py-2 text-xs font-semibold text-[#3730AA] transition hover:bg-[#3730AA] hover:text-white"
          >
            <Tag className="h-3.5 w-3.5" />
            Print Sticker
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#16115E] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#3730AA]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* 1. CURRENT ASSET SNAPSHOT CARD */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Fingerprint className="h-4 w-4 text-[#FFC85C]" />
            <h2 className="text-xs font-bold text-[#16115E]">
              Current Asset Snapshot
            </h2>
          </div>

          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-3 w-3" />
            Active Record
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Brand &amp; Model
            </div>
            <div className="mt-1 text-xs font-bold text-[#16115E]">
              {brandAndModel || 'N/A'}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Serial Number
            </div>
            <div className="mt-1 font-mono text-xs font-bold text-[#16115E]">
              {machine.serialNumber || 'N/A'}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Network IP
            </div>
            <div className="mt-1 font-mono text-xs font-bold text-[#16115E]">
              {machine.ipAddress || 'N/A'}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Current Status
            </div>
            <div className="mt-1 text-xs font-bold text-[#16115E]">
              {statusLabels[machine.status] || machine.status}
            </div>
          </div>

          <div className="sm:col-span-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Hierarchy &amp; Location
            </div>
            <div className="mt-1 text-xs font-bold text-[#16115E]">
              {machine.companyName
                ? `${machine.companyName} > ${machine.departmentName} > ${machine.sectionName}`
                : 'Unassigned'}
            </div>
            {machine.location && (
              <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                <MapPin className="h-3 w-3 text-slate-400" />
                <span>{machine.location}</span>
              </div>
            )}
          </div>

          <div className="sm:col-span-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Purchase Details
            </div>
            <div className="mt-1 text-xs font-bold text-[#16115E]">
              Install: {formatDate(machine.purchaseDate)}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              Invoice: {machine.purchaseInvoiceNo || 'N/A'} | Warranty:{' '}
              {machine.warrantyDays} Days
            </div>
          </div>
        </div>
      </section>

      {/* 2. MAINTENANCE & UPKEEP */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[#FFC85C]" />
            <h2 className="text-xs font-bold text-[#16115E]">
              Maintenance &amp; Upkeep
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setMaintOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#FFC85C] px-3 py-1.5 text-xs font-bold text-[#16115E] shadow-2xs transition hover:bg-[#f5bc48] print:hidden"
          >
            + Log Maintenance
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-2.5">Date</th>
                <th className="px-4 py-2.5">Action Type</th>
                <th className="px-4 py-2.5">Performed By</th>
                <th className="px-4 py-2.5">Remarks</th>
                <th className="px-5 py-2.5 text-right">Logged By</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {maintenanceLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-xs text-slate-400"
                  >
                    No maintenance logs recorded yet.
                  </td>
                </tr>
              ) : (
                maintenanceLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-5 py-3 font-bold text-[#16115E]">
                      {formatDate(log.logDate)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded bg-[#3730AA]/10 px-2.5 py-1 text-[11px] font-bold text-[#3730AA]">
                        {log.actionType}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">
                      {log.performedBy || 'IT Team'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {log.remarks || '-'}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-400">
                      {log.loggedBy || 'System'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. COMPLIANCE EVIDENCE */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#FFC85C]" />
            <h2 className="text-xs font-bold text-[#16115E]">
              Compliance Evidence
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setDocOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFC85C] px-3 py-1.5 text-xs font-bold text-[#16115E] shadow-2xs transition hover:bg-[#f5bc48] print:hidden"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Doc
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-2.5">Uploaded On</th>
                <th className="px-4 py-2.5">Document Type</th>
                <th className="px-4 py-2.5">Title / Ref</th>
                <th className="px-5 py-2.5 text-right">Download</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {documents.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-8 text-center text-xs text-slate-400"
                  >
                    No documents uploaded yet.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                      {formatDateTime(doc.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-[#3730AA]/10 px-2 py-0.5 text-[10px] font-bold text-[#3730AA]">
                        {doc.docType}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-[#16115E]">
                      {doc.title}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <a
                          href={doc.fileUrl}
                          download
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#16115E] hover:bg-slate-50"
                        >
                          <FileDown className="h-3.5 w-3.5 text-[#3730AA]" />
                          Download
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            startTransition(() =>
                              deleteMachineDocument(doc.id, machine.id)
                            )
                          }
                          className="text-slate-300 hover:text-[#FF653F] print:hidden"
                          title="Delete Document"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. IMMUTABLE AUDIT HISTORY */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
          <History className="h-4 w-4 text-[#3730AA]" />
          <h2 className="text-xs font-bold text-[#16115E]">
            Immutable Audit History
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-2.5">Timestamp</th>
                <th className="px-4 py-2.5">Action</th>
                <th className="px-4 py-2.5">User</th>
                <th className="px-5 py-2.5">Changes / Snapshot</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {auditHistory.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-6 text-center text-xs text-slate-400"
                  >
                    No audit entries recorded.
                  </td>
                </tr>
              ) : (
                auditHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-[11px] text-slate-500">
                      {formatDateTime(item.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold uppercase text-emerald-700 ring-1 ring-emerald-200">
                        {item.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 italic text-slate-500">
                      {item.actor}
                    </td>
                    <td className="px-5 py-3 font-mono text-[11px] text-slate-700">
                      {item.snapshot}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* LOG MAINTENANCE MODAL */}
      <Modal
        isOpen={maintOpen}
        onClose={() => setMaintOpen(false)}
        title={`Log Maintenance — ${machine.machineTag}`}
      >
        <form action={handleMaintSubmit} className="space-y-3.5">
          <input type="hidden" name="machineId" value={machine.id} />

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
            <label className={labelClass}>Action Type *</label>
            <select name="actionType" required className={inputClass}>
              <option value="Network/IP Reconfiguration">
                Network/IP Reconfiguration
              </option>
              <option value="Biometric Sensor Cleaning">
                Biometric Sensor Cleaning
              </option>
              <option value="Firmware / Time Sync Update">
                Firmware / Time Sync Update
              </option>
              <option value="Power Adapter / Battery Replacement">
                Power Adapter / Battery Replacement
              </option>
              <option value="General Inspection">General Inspection</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              New IP Address (Optional — updates live IP)
            </label>
            <input
              name="newIpAddress"
              placeholder="Leave blank unless IP changed (e.g., 192.168.11.236)"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Performed By</label>
            <input
              name="performedBy"
              defaultValue="IT Team"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Remarks</label>
            <textarea
              name="remarks"
              rows={2}
              placeholder="Optional description..."
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMaintOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-[#FFC85C] px-4 py-2 text-xs font-bold text-[#16115E] hover:bg-[#f5bc48]"
            >
              {isPending ? 'Saving...' : 'Save Log'}
            </button>
          </div>
        </form>
      </Modal>

      {/* UPLOAD COMPLIANCE DOCUMENT MODAL */}
      <Modal
        isOpen={docOpen}
        onClose={() => setDocOpen(false)}
        title={`Upload Compliance Evidence — ${machine.machineTag}`}
      >
        <form action={handleDocSubmit} className="space-y-3.5">
          <input type="hidden" name="machineId" value={machine.id} />

          <div>
            <label className={labelClass}>Document Type *</label>
            <select name="docType" className={inputClass}>
              <option value="Invoice">Purchase Invoice / PO</option>
              <option value="Warranty">Warranty Certificate</option>
              <option value="Installation Sheet">Installation Sign-Off</option>
              <option value="Service Report">Vendor Service Report</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Title / Reference *</label>
            <input
              name="title"
              required
              placeholder="e.g., ZKTeco G4 Pro Invoice"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>File (PDF / Image) *</label>
            <input name="file" type="file" required className={inputClass} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDocOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-[#FFC85C] px-4 py-2 text-xs font-bold text-[#16115E] hover:bg-[#f5bc48]"
            >
              {isPending ? 'Uploading...' : 'Upload Doc'}
            </button>
          </div>
        </form>
      </Modal>

      {/* PRINT STICKER MODAL */}
      <Modal
        isOpen={stickerOpen}
        onClose={() => setStickerOpen(false)}
        title="Printable Punch Machine Sticker"
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto max-w-xs rounded-xl border-2 border-dashed border-[#3730AA] bg-slate-50 p-5">
            <div className="text-[11px] font-bold uppercase text-[#3730AA]">
              {machine.companyName || 'Punch Machine'}
            </div>
            <div className="mt-1 font-mono text-xl font-black text-[#16115E]">
              {machine.machineTag}
            </div>
            <div className="mt-1 text-xs font-semibold text-slate-600">
              {machine.machineName} • {machine.machineType}
            </div>
            <div className="mt-2 border-t border-slate-200 pt-2 font-mono text-[11px] text-slate-500">
              IP: {machine.ipAddress || 'N/A'} | SN:{' '}
              {machine.serialNumber || 'N/A'}
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#16115E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3730AA]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Sticker
          </button>
        </div>
      </Modal>
    </div>
  );
}