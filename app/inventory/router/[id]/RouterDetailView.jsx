'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Wifi,
  Printer,
  Barcode,
  SquarePen,
  Wrench,
  FilePlus2,
  MapPin,
  Server,
  Network,
  FileText,
  History,
  FolderOpen,
  Eye,
  EyeOff,
  ClipboardCheck,
  FileDown,
  Trash2,
} from 'lucide-react';
import Modal from '@/app/components/ui/Modal';
import { useToast } from '@/app/components/ui/ToastProvider';
import {
  addRouterMaintenance,
  deleteRouterMaintenance,
  uploadRouterDocument,
  deleteRouterDocument,
} from '@/app/actions/routerDetailActions';

const statusBadgeMap = {
  running: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-400',
  standby: 'bg-[#FFC85C]/30 text-[#16115E] ring-1 ring-[#FFC85C]',
  in_repair: 'bg-amber-50 text-amber-700 ring-1 ring-amber-300',
  damaged: 'bg-[#FF653F]/15 text-[#FF653F] ring-1 ring-[#FF653F]/40',
  retired: 'bg-slate-100 text-slate-600 ring-1 ring-slate-300',
};

function formatDate(dateInput) {
  if (!dateInput) return 'N/A';
  const d =
    dateInput instanceof Date
      ? dateInput
      : new Date(
          String(dateInput).includes('T')
            ? dateInput
            : `${dateInput}T00:00:00`
        );
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getWarrantyValidity(purchaseDate, warrantyDays) {
  if (!purchaseDate || !warrantyDays || Number(warrantyDays) <= 0) {
    return { text: 'No warranty', expired: false, hasWarranty: false };
  }
  const start = new Date(`${purchaseDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) {
    return { text: 'No warranty', expired: false, hasWarranty: false };
  }
  const expiry = new Date(start);
  expiry.setDate(expiry.getDate() + Number(warrantyDays));
  const expired = expiry < new Date();
  const formatted = expiry.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return {
    text: expired ? `Expired (${formatted})` : `Valid till ${formatted}`,
    expired,
    hasWarranty: true,
  };
}

export default function RouterDetailView({
  routerAsset,
  maintenanceLogs,
  documents,
}) {
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const [showWifiPass, setShowWifiPass] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [stickerOpen, setStickerOpen] = useState(false);
  const [maintOpen, setMaintOpen] = useState(false);
  const [docOpen, setDocOpen] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const warranty = getWarrantyValidity(
    routerAsset.purchaseDate,
    routerAsset.warrantyDays
  );

  const adminPanelText = [
    routerAsset.adminUsername,
    routerAsset.adminPassword,
  ]
    .filter(Boolean)
    .join(' / ');

  const handleMaintSubmit = (formData) => {
    startTransition(async () => {
      const res = await addRouterMaintenance(formData);
      if (res?.error) {
        toast.error('Validation Error', res.error);
        return;
      }
      toast.success('Maintenance Logged', 'Service record added to history.');
      setMaintOpen(false);
    });
  };

  const handleDocSubmit = (formData) => {
    startTransition(async () => {
      const res = await uploadRouterDocument(formData);
      if (res?.error) {
        toast.error('Upload Error', res.error);
        return;
      }
      toast.success('Document Added', 'Provenance document uploaded.');
      setDocOpen(false);
    });
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#16115E] placeholder:text-slate-400 focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15';
  const labelClass =
    'mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500';

  return (
    <div className="space-y-5">
      {/* TOP HEADER BAR */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Back Circle + WiFi Icon + Tag + Name + Status + Added Date */}
        <div className="flex items-center gap-3.5">
          <Link
            href="/inventory/router"
            title="Back to Router Inventory"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-[#16115E] transition hover:bg-slate-100 print:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Wifi className="h-5 w-5 text-[#3730AA]" />
              <h1 className="text-lg font-extrabold tracking-tight text-[#16115E]">
                {routerAsset.routerTag}
              </h1>
              <span className="text-sm font-medium text-slate-400">
                - {routerAsset.routerName}
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  statusBadgeMap[routerAsset.status] || statusBadgeMap.running
                }`}
              >
                {routerAsset.status.replace('_', ' ')}
              </span>
            </div>

            <p className="mt-0.5 text-[11px] text-slate-400">
              Added on {formatDate(routerAsset.createdAt)}
            </p>
          </div>
        </div>

        {/* Right: 5 Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#16115E] px-3 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#3730AA]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Details
          </button>

          <button
            type="button"
            onClick={() => setStickerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
          >
            <Barcode className="h-3.5 w-3.5 text-slate-600" />
            Print Sticker
          </button>

          <Link
            href={`/inventory/router/${routerAsset.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#16115E] shadow-2xs transition hover:bg-slate-50"
          >
            <SquarePen className="h-3.5 w-3.5 text-[#3730AA]" />
            Edit Router
          </Link>

          <button
            type="button"
            onClick={() => setMaintOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#3730AA]/25 bg-[#3730AA]/10 px-3 py-2 text-xs font-semibold text-[#3730AA] transition hover:bg-[#3730AA] hover:text-white"
          >
            <Wrench className="h-3.5 w-3.5" />
            Log Maintenance
          </button>

          <button
            type="button"
            onClick={() => setDocOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFC85C] px-3.5 py-2 text-xs font-bold text-[#16115E] shadow-2xs transition hover:bg-[#f5bc48]"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Add Document
          </button>
        </div>
      </div>

      {/* 4-COLUMN SPECIFICATION GRID */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* CARD 1: PLACEMENT & IDENTITY */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-3">
            <MapPin className="h-4 w-4 text-slate-400" />
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Placement & Identity
            </h2>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Company</span>
              <span className="font-bold text-[#16115E]">
                {routerAsset.companyName}
              </span>
            </div>

            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Department</span>
              <span className="font-bold text-[#16115E]">
                {routerAsset.departmentName}
              </span>
            </div>

            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Section / Location</span>
              <span className="font-bold text-[#16115E]">
                {routerAsset.sectionName}
              </span>
            </div>
          </div>
        </section>

        {/* CARD 2: HARDWARE SPECS */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Server className="h-4 w-4 text-slate-400" />
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Hardware Specs
            </h2>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Device Type</span>
              <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-[#16115E]">
                {routerAsset.routerType || 'N/A'}
              </span>
            </div>

            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Brand</span>
              <span className="font-bold text-[#16115E]">
                {routerAsset.brandName || 'N/A'}
              </span>
            </div>

            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Model</span>
              <span className="font-bold text-[#16115E]">
                {routerAsset.modelName || 'N/A'}
              </span>
            </div>
          </div>
        </section>

        {/* CARD 3: NETWORK & AUTH */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Network className="h-4 w-4 text-slate-400" />
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Network & Auth
            </h2>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500">Router IP</span>
              <span className="font-mono font-bold text-[#16115E]">
                {routerAsset.routerIpAddress || 'N/A'}
              </span>
            </div>

            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500">Gateway IP</span>
              <span className="font-mono font-bold text-[#16115E]">
                {routerAsset.routingIpAddress || 'N/A'}
              </span>
            </div>

            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500">MAC Address</span>
              <span className="font-mono font-bold text-[#16115E]">
                {routerAsset.routerMacAddress}
              </span>
            </div>

            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500">SSID (WiFi)</span>
              <span className="font-bold text-[#3730AA]">
                {routerAsset.wifiName || 'Not Configured'}
              </span>
            </div>

            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500">WiFi Password</span>
              <div className="flex items-center gap-1.5">
                {routerAsset.wifiPassword ? (
                  <>
                    <span
                      className={`font-mono font-bold text-[#16115E] transition ${
                        showWifiPass ? '' : 'blur-[4px] select-none'
                      }`}
                    >
                      {routerAsset.wifiPassword}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowWifiPass((p) => !p)}
                      className="text-slate-400 hover:text-[#3730AA]"
                      title={showWifiPass ? 'Hide Password' : 'Reveal Password'}
                    >
                      {showWifiPass ? (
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

            <div className="flex items-center justify-between py-2">
              <span className="text-slate-500">Admin Panel</span>
              <div className="flex items-center gap-1.5">
                {adminPanelText ? (
                  <>
                    <span
                      className={`font-mono font-bold text-[#16115E] transition ${
                        showAdminPanel ? '' : 'blur-[4px] select-none'
                      }`}
                    >
                      {adminPanelText}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAdminPanel((p) => !p)}
                      className="text-slate-400 hover:text-[#3730AA]"
                      title={
                        showAdminPanel
                          ? 'Hide Admin Credentials'
                          : 'Reveal Admin Credentials'
                      }
                    >
                      {showAdminPanel ? (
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
          </div>
        </section>

        {/* CARD 4: PROCUREMENT */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-3">
            <FileText className="h-4 w-4 text-slate-400" />
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Procurement
            </h2>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Purchase Date</span>
              <span className="font-bold text-[#16115E]">
                {formatDate(routerAsset.purchaseDate)}
              </span>
            </div>

            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Invoice / PO #</span>
              <span className="font-bold text-[#16115E]">
                {routerAsset.purchaseInvoiceNo || 'N/A'}
              </span>
            </div>

            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Warranty Validity</span>
              <span
                className={`font-bold ${
                  warranty.expired
                    ? 'text-[#FF653F]'
                    : warranty.hasWarranty
                    ? 'text-emerald-600'
                    : 'text-slate-400'
                }`}
              >
                {warranty.text}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* BOTTOM 2-COLUMN SECTION: MAINTENANCE HISTORY & PROVENANCE DOCUMENTS */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* LEFT: MAINTENANCE HISTORY */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-slate-400" />
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#16115E]">
                Maintenance History
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
              {maintenanceLogs.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-2.5">Date</th>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Performed By</th>
                  <th className="px-5 py-2.5 text-right">Remarks</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {maintenanceLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-12 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <ClipboardCheck className="h-7 w-7 text-slate-200" />
                        <span className="mt-2 text-xs">
                          No maintenance logged yet.
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  maintenanceLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-5 py-3 font-medium text-slate-600">
                        {formatDate(log.logDate)}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#16115E]">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {log.performedBy || '-'}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-500">
                        <div className="inline-flex items-center justify-end gap-2">
                          <span>{log.remarks || '-'}</span>
                          <button
                            type="button"
                            onClick={() =>
                              startTransition(() =>
                                deleteRouterMaintenance(log.id, routerAsset.id)
                              )
                            }
                            className="text-slate-300 hover:text-[#FF653F] print:hidden"
                            title="Delete Entry"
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

        {/* RIGHT: PROVENANCE DOCUMENTS */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4 text-slate-400" />
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#16115E]">
                Provenance Documents
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
              {documents.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Title</th>
                  <th className="px-5 py-2.5 text-right">Download</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {documents.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-5 py-12 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <FileText className="h-7 w-7 text-slate-200" />
                        <span className="mt-2 text-xs">
                          No documents uploaded yet.
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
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
                                deleteRouterDocument(doc.id, routerAsset.id)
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
      </div>

      {/* LOG MAINTENANCE MODAL */}
      <Modal
        isOpen={maintOpen}
        onClose={() => setMaintOpen(false)}
        title={`Log Maintenance — ${routerAsset.routerTag}`}
      >
        <form action={handleMaintSubmit} className="space-y-3.5">
          <input type="hidden" name="routerId" value={routerAsset.id} />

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
              placeholder="e.g., Firmware Upgrade, Factory Reset, Adapter Replaced"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Performed By</label>
            <input
              name="performedBy"
              placeholder="e.g., Shekh Mohibur Rahman"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Remarks</label>
            <textarea
              name="remarks"
              rows={3}
              placeholder="Optional maintenance notes..."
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
              className="rounded-lg bg-[#3730AA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16115E]"
            >
              {isPending ? 'Saving...' : 'Save Log'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ADD PROVENANCE DOCUMENT MODAL */}
      <Modal
        isOpen={docOpen}
        onClose={() => setDocOpen(false)}
        title={`Add Document — ${routerAsset.routerTag}`}
      >
        <form action={handleDocSubmit} className="space-y-3.5">
          <input type="hidden" name="routerId" value={routerAsset.id} />

          <div>
            <label className={labelClass}>Document Type *</label>
            <select name="docType" className={inputClass}>
              <option value="Invoice">Invoice / PO</option>
              <option value="Warranty">Warranty Card</option>
              <option value="Config Backup">Config Backup</option>
              <option value="Network Diagram">Network Diagram</option>
              <option value="General">General Document</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Document Title *</label>
            <input
              name="title"
              required
              placeholder="e.g., Purchase Invoice #000057"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>File (PDF / Image / Config) *</label>
            <input
              name="file"
              type="file"
              required
              className={inputClass}
            />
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
              {isPending ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        </form>
      </Modal>

      {/* PRINT STICKER MODAL */}
      <Modal
        isOpen={stickerOpen}
        onClose={() => setStickerOpen(false)}
        title="Printable Router Sticker"
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto max-w-xs rounded-xl border-2 border-dashed border-[#3730AA] bg-slate-50 p-5">
            <div className="text-[11px] font-bold uppercase text-[#3730AA]">
              {routerAsset.companyName}
            </div>
            <div className="mt-1 font-mono text-xl font-black text-[#16115E]">
              {routerAsset.routerTag}
            </div>
            <div className="mt-1 text-xs font-semibold text-slate-600">
              {routerAsset.routerName} • {routerAsset.routerType}
            </div>
            <div className="mt-2 border-t border-slate-200 pt-2 font-mono text-[11px] text-slate-500">
              IP: {routerAsset.routerIpAddress || 'N/A'} | MAC:{' '}
              {routerAsset.routerMacAddress}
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