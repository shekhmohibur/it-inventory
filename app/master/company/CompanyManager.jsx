'use client';

import { useState, useTransition } from 'react';
import { SquarePen, Trash2, MapPin, Building2 } from 'lucide-react';
import CrudTableCard from '@/app/components/ui/CrudTableCard';
import Modal from '@/app/components/ui/Modal';
import ConfirmModal from '@/app/components/ui/ConfirmModal';
import ImageUpload from '@/app/components/ui/ImageUpload';
import { useToast } from '@/app/components/ui/ToastProvider';
import {
  createCompany,
  updateCompany,
  deleteCompany,
} from '@/app/actions/companyActions';

export default function CompanyManager({ initialData }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  const openAddModal = () => {
    setEditingCompany(null);
    setIsModalOpen(true);
  };

  const openEditModal = (company) => {
    setEditingCompany(company);
    setIsModalOpen(true);
  };

  const handleSubmit = (formData) => {
    startTransition(async () => {
      if (editingCompany) {
        await updateCompany(editingCompany.id, formData);
        toast.success('Company Updated', `${formData.get('name')} has been updated.`);
      } else {
        await createCompany(formData);
        toast.success('Company Added', `${formData.get('name')} has been created.`);
      }
      setIsModalOpen(false);
      setEditingCompany(null);
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteCompany(deleteTarget.id);
      toast.success('Company Deleted', `${deleteTarget.name} was removed.`);
      setDeleteTarget(null);
    });
  };

  const columns = [
    {
      key: 'name',
      header: 'COMPANY',
      render: (row) => (
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-[#3730AA]">
            {row.logoUrl ? (
              <img
                src={row.logoUrl}
                alt={row.name}
                className="h-full w-full object-contain p-1"
              />
            ) : (
              <Building2 className="h-5 w-5" />
            )}
          </div>
          <div>
            <div className="font-bold text-[#16115E]">{row.name}</div>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
              <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="max-w-[230px] truncate">
                {row.address || 'No address set'}
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'shortName',
      header: 'SHORT NAME',
      align: 'center',
      render: (row) => (
        <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-bold uppercase text-[#16115E]">
          {row.shortName}
        </span>
      ),
    },
    {
      key: 'departmentsCount',
      header: 'DEPARTMENTS',
      align: 'center',
      render: (row) => (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#3730AA]/10 text-xs font-bold text-[#3730AA]">
          {row.departmentsCount}
        </span>
      ),
    },
    {
      key: 'sectionsCount',
      header: 'SECTIONS',
      align: 'center',
      render: (row) => (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FFC85C]/30 text-xs font-bold text-[#16115E]">
          {row.sectionsCount}
        </span>
      ),
    },
    {
      key: 'employeesCount',
      header: 'EMPLOYEES',
      align: 'center',
      render: (row) => (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FF653F]/15 text-xs font-bold text-[#FF653F]">
          {row.employeesCount}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'ACTIONS',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1 print:hidden">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            title="Edit Company"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
          >
            <SquarePen className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            title="Delete Company"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#FF653F]/10 hover:text-[#FF653F]"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <CrudTableCard
        data={initialData}
        columns={columns}
        searchKeys={['name', 'shortName', 'address']}
        searchPlaceholder="Search by company name or short name..."
        addLabel="Add Company"
        onAddClick={openAddModal}
        itemLabel="companies"
        emptyMessage="No companies found. Click '+ Add Company' to create one."
      />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCompany ? 'Edit Company' : 'Add Company'}
      >
        <form action={handleSubmit} className="space-y-4">
          <ImageUpload
            key={editingCompany?.id || 'new'}
            name="logo"
            label="Company Logo"
            defaultPreview={editingCompany?.logoUrl || null}
          />

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Company Name
            </label>
            <input
              name="name"
              defaultValue={editingCompany?.name || ''}
              placeholder="e.g., Kaizer Knitwears Ltd."
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Short Name
            </label>
            <input
              name="shortName"
              defaultValue={editingCompany?.shortName || ''}
              placeholder="e.g., KKL"
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm uppercase text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Address / Location
            </label>
            <input
              name="address"
              defaultValue={editingCompany?.address || ''}
              placeholder="e.g., Nayapara, Kashimpur, Gazipur"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-[#FF653F] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#e5532f] disabled:opacity-50"
            >
              {isPending
                ? 'Saving...'
                : editingCompany
                ? 'Update Company'
                : 'Save Company'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Custom Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        isPending={isPending}
        title="Delete Company"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? All linked departments and sections will also be removed.`}
      />
    </>
  );
}