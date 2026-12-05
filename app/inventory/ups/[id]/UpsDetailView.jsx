'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Tag,
  CheckCircle2,
  FileShield,
  Wrench,
  History,
  FolderOpen,
  ClipboardList,
  FileDown,
  Trash2,
  Printer,
} from 'lucide-react';
import Modal from '@/app/components/ui/Modal';
import { useToast } from '@/app/components/ui/ToastProvider';
import {
  addUpsMaintenance,
  uploadUpsDocument,
  deleteUpsDocument,
} from '@/app/actions/upsDetailActions';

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

function formatAuditTime(ts) {
  if (!ts) return '';
  const d = ts instanceof Date ? ts : new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  const datePart = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart}, ${timePart}`;
}

export default function UpsDetailView({
  upsAsset,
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
      const res = await addUpsMaintenance(formData);
      if (res?.error) {
        toast.error('Validation Error', res.error);
        return;
      }
      toast.success('Log Added', 'Maintenance & lifecycle record saved.');
      setMaintOpen(false);
    });
  };

  const handleDocSubmit = (formData) => {
    startTransition(async () => {
      const res = await uploadUpsDocument(formData);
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

  return (
    <div className="space-y-4">
      {/* TOP AUDIT DASHBOARD HEADER */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-[#16115E]">
            Audit Dashboard: {upsAsset.upsTag}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Asset Name:{' '}
            <strong className="font-semibold text-[#16115E]">
              {upsAsset.upsName}
            </strong>{' '}
            <span className="text-slate-300">|</span> Serial/Model:{' '}
            <strong className="font-semibold text-[#16115E]">
              {upsAsset.modelName || 'N/A'}
            </strong>
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end print:hidden">
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Active Asset
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/inventory/ups"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Inventory
            </Link>

            <button
              type="button"
              onClick={() => setStickerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#3730AA]/25 bg-[#3730AA]/10 px-3 py-1.5 text-xs font-semibold text-[#3730AA] transition hover:bg-[#3730AA] hover:text-white"
            >
              <Tag className="h-3.5 w-3.5" />
              Print Sticker
            </button>
          </div>
        </div>
      </div>

      {/* MAIN 2-COLUMN WORKSPACE (Left 2 cols: Documents + Maintenance | Right 1 col: System Audit Trail) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* LEFT COLUMN STACK */}
        <div className="space-y-4 lg:col-span-2">
          {/* 1. DOCUMENT EVIDENCE (PROVENANCE) */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <FileShield className="h-4 w-4 text-slate-500" />
                <h2 className="text-xs font-bold text-[#16115E]">
                  Document Evidence (Provenance)
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setDocOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-700 print:hidden"
              >
                + Upload
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-2.5">TYPE</th>
                    <th className="px-4 py-2.5">TITLE</th>
                    <th className="px-4 py-2.5">UPLOADED BY</th>
                    <th className="px-4 py-2.5">DATE</th>
                    <th className="px-5 py-2.5 text-right">ACTION</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {documents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center">
                        <div className="flex flex-col items-center justify-center text-slate-400">
                          <FolderOpen className="h-7 w-7 text-slate-300" />
                          <span className="mt-2 text-xs">
                            No compliance documents attached to this asset.
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    documents.map((doc) => (
                      <tr key={doc.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3">
                          <span className="rounded bg-[#3730AA]/10 px-2 py-0.5 text-[10px] font-bold text-[#3730AA]">
                            {doc.docType}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-[#16115E]">
                          {doc.title}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {doc.uploadedBy}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {formatAuditTime(doc.createdAt)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <a
                              href={doc.fileUrl}
                              download
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold text-[#16115E] hover:bg-slate-50"
                            >
                              <FileDown className="h-3 w-3 text-[#3730AA]" />
                              Download
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                startTransition(() =>
                                  deleteUpsDocument(doc.id, upsAsset.id)
                                )
                              }
                              className="text-slate-300 hover:text-[#FF653F]"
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

          {/* 2. MAINTENANCE & LIFECYCLE LOG */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-slate-500" />
                <h2 className="text-xs font-bold text-[#16115E]">
                  Maintenance &amp; Lifecycle Log
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setMaintOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#FFC85C] px-3 py-1.5 text-xs font-bold text-[#16115E] shadow-2xs transition hover:bg-[#f5bc48] print:hidden"
              >
                + Add Log
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-2.5">DATE</th>
                    <th className="px-4 py-2.5">ACTION</th>
                    <th className="px-4 py-2.5">PERFORMED BY</th>
                    <th className="px-4 py-2.5">NEXT DUE</th>
                    <th className="px-5 py-2.5">REMARKS</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {maintenanceLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center">
                        <div className="flex flex-col items-center justify-center text-slate-400">
                          <ClipboardList className="h-7 w-7 text-slate-300" />
                          <span className="mt-2 text-xs">
                            No maintenance records found.
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    maintenanceLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/60">
                        <td className="whitespace-nowrap px-5 py-3 font-semibold text-[#16115E]">
                          {formatDate(log.logDate)}
                        </td>
                        <td className="px-4 py-3 font-bold text-[#3730AA]">
                          {log.action}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {log.performedBy || 'IT Team'}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {log.nextDueDate ? formatDate(log.nextDueDate) : '-'}
                        </td>
                        <td className="px-5 py-3 text-slate-500">
                          {log.remarks || '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: SYSTEM AUDIT TRAIL TIMELINE */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <History className="h-4 w-4 text-slate-500" />
            <h2 className="text-xs font-bold text-[#16115E]">
              System Audit Trail
            </h2>
          </div>

          {auditHistory.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No audit events recorded yet.
            </div>
          ) : (
            <div className="relative space-y-5 pl-5 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-0.5 before:bg-slate-200">
              {auditHistory.map((item) => {
                const isCreated = item.title === 'Asset Created';
                return (
                  <div key={item.id} className="relative">
                    <span
                      className={`absolute -left-5 top-1 h-3 w-3 rounded-full ring-4 ring-white ${
                        isCreated ? 'bg-emerald-500' : 'bg-[#FFC85C]'
                      }`}
                    />
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-[#16115E]">
                          {item.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          Action by:{' '}
                          <strong className="font-semibold text-slate-700">
                            {item.actor}
                          </strong>
                        </div>
                        {item.statusBadge && (
                          <div className="mt-1.5 inline-block rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600">
                            Status:{' '}
                            <strong className="font-bold text-[#16115E]">
                              {item.statusBadge}
                            </strong>
                          </div>
                        )}
                      </div>

                      <span className="shrink-0 text-[10px] text-slate-400">
                        {formatAuditTime(item.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* ADD MAINTENANCE & LIFECYCLE LOG MODAL */}
      <Modal
        isOpen={maintOpen}
        onClose={() => setMaintOpen(false)}
        title={`Add Maintenance Log — ${upsAsset.upsTag}`}
      >
        <form action={handleMaintSubmit} className="space-y-3.5">
          <input type="hidden" name="upsId" value={upsAsset.id} />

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
            <label className={labelClass}>Action *</label>
            <input
              name="action"
              required
              placeholder="e.g., 12V 7Ah Battery Replacement, Backup Load Test"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Performed By</label>
              <input
                name="performedBy"
                defaultValue="IT Team"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Next Due Date</label>
              <input name="nextDueDate" type="date" className={inputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Remarks</label>
            <textarea
              name="remarks"
              rows={2}
              placeholder="Battery serial or runtime notes..."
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

      {/* UPLOAD DOCUMENT EVIDENCE MODAL */}
      <Modal
        isOpen={docOpen}
        onClose={() => setDocOpen(false)}
        title={`Upload Document — ${upsAsset.upsTag}`}
      >
        <form action={handleDocSubmit} className="space-y-3.5">
          <input type="hidden" name="upsId" value={upsAsset.id} />

          <div>
            <label className={labelClass}>Document Type *</label>
            <select name="docType" className={inputClass}>
              <option value="Invoice">Purchase Invoice</option>
              <option value="Warranty">Warranty Card</option>
              <option value="Disposal / Scrap">Scrap / Condemnation Note</option>
              <option value="Service Report">Service Report</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Title *</label>
            <input
              name="title"
              required
              placeholder="e.g., Power Guard 650VA Warranty Card"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Uploaded By</label>
            <input
              name="uploadedBy"
              defaultValue="System"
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
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              {isPending ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </form>
      </Modal>

      {/* PRINT STICKER MODAL */}
      <Modal
        isOpen={stickerOpen}
        onClose={() => setStickerOpen(false)}
        title="Printable UPS Asset Sticker"
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto max-w-xs rounded-xl border-2 border-dashed border-[#3730AA] bg-slate-50 p-5">
            <div className="text-[11px] font-bold uppercase text-[#3730AA]">
              {upsAsset.brandName || 'UPS'} • {upsAsset.upsCapacity || ''}
            </div>
            <div className="mt-1 font-mono text-xl font-black text-[#16115E]">
              {upsAsset.upsTag}
            </div>
            <div className="mt-1 text-xs font-semibold text-slate-600">
              {upsAsset.upsName} ({upsAsset.upsType})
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