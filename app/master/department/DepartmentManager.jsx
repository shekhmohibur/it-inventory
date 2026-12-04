'use client';

import { useState, useTransition } from 'react';
import { SquarePen, Trash2, Network, Building2 } from 'lucide-react';
import CrudTableCard from '@/app/components/ui/CrudTableCard';
import Modal from '@/app/components/ui/Modal';
import ConfirmModal from '@/app/components/ui/ConfirmModal';
import { useToast } from '@/app/components/ui/ToastProvider';
import {
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '@/app/actions/departmentActions';

export default function DepartmentManager({ initialData, companiesList }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  const openAddModal = () => {
    setEditingDept(null);
    setIsModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setIsModalOpen(true);
  };

  const handleSubmit = (formData) => {
    startTransition(async () => {
      if (editingDept) {
        await updateDepartment(editingDept.id, formData);
        toast.success('Department Updated', `${formData.get('name')} has been updated.`);
      } else {
        await createDepartment(formData);
        toast.success('Department Added', `${formData.get('name')} has been created.`);
      }
      setIsModalOpen(false);
      setEditingDept(null);
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteDepartment(deleteTarget.id);
      toast.success('Department Deleted', `${deleteTarget.name} was removed.`);
      setDeleteTarget(null);
    });
  };

  const columns = [
    {
      key: 'name',
      header: 'DEPARTMENT NAME',
      render: (row) => (
        <div className="flex items-center gap-3.5">
          {/* Department Soft Icon Box */}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#3730AA]/10 text-[#3730AA]">
            <Network className="h-5 w-5" />
          </div>

          {/* Department Name + Ref Slug */}
          <div>
            <div className="font-bold text-[#16115E]">{row.name}</div>
            <div className="mt-0.5 font-mono text-xs text-slate-400">
              Ref: {row.refSlug}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'companyName',
      header: 'PARENT COMPANY',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-50 text-[#3730AA]">
            {row.companyLogo ? (
              <img
                src={row.companyLogo}
                alt={row.companyName}
                className="h-full w-full object-contain p-0.5"
              />
            ) : (
              <Building2 className="h-4 w-4" />
            )}
          </div>
          <span className="font-medium text-[#16115E]">{row.companyName}</span>
        </div>
      ),
    },
    {
      key: 'sectionsCount',
      header: 'SECTIONS',
      align: 'center',
      render: (row) => (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#3730AA]/10 text-xs font-bold text-[#3730AA]">
          {row.sectionsCount}
        </span>
      ),
    },
    {
      key: 'employeesCount',
      header: 'EMPLOYEES',
      align: 'center',
      render: (row) => (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FFC85C]/35 text-xs font-bold text-[#16115E]">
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
            title="Edit Department"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
          >
            <SquarePen className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            disabled={isPending}
            title="Delete Department"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#FF653F]/10 hover:text-[#FF653F] disabled:opacity-50"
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
        searchKeys={['name', 'refSlug', 'companyName']}
        searchPlaceholder="Search by department or company name..."
        addLabel="Add Department"
        onAddClick={openAddModal}
        itemLabel="departments"
        emptyMessage="No departments found. Click '+ Add Department' to create one."
      />

      {/* Add / Edit Department Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDept ? 'Edit Department' : 'Add Department'}
      >
        <form action={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Parent Company
            </label>
            <select
              name="companyId"
              defaultValue={editingDept?.companyId || ''}
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
            >
              <option value="" disabled>
                -- Select Company --
              </option>
              {companiesList.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  {comp.name} ({comp.shortName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Department Name
            </label>
            <input
              name="name"
              defaultValue={editingDept?.name || ''}
              placeholder="e.g., Knitting & Dyeing"
              required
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
                : editingDept
                ? 'Update Department'
                : 'Save Department'}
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
        title="Delete Department"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? All linked sections will also be removed.`}
      />
    </>
  );
}