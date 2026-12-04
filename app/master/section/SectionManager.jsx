'use client';

import { useState, useTransition, useMemo } from 'react';
import {
  SquarePen,
  Trash2,
  Puzzle,
  Network,
  CornerDownRight,
} from 'lucide-react';
import CrudTableCard from '@/app/components/ui/CrudTableCard';
import Modal from '@/app/components/ui/Modal';
import ConfirmModal from '@/app/components/ui/ConfirmModal';
import { useToast } from '@/app/components/ui/ToastProvider';
import {
  createSection,
  updateSection,
  deleteSection,
} from '@/app/actions/sectionActions';

export default function SectionManager({
  initialData,
  companiesList,
  departmentsList,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  // Filter departments based on selected Company in modal
  const filteredDepartments = useMemo(() => {
    if (!selectedCompanyId) return departmentsList;
    return departmentsList.filter(
      (d) => String(d.companyId) === String(selectedCompanyId)
    );
  }, [departmentsList, selectedCompanyId]);

  const openAddModal = () => {
    setEditingSection(null);
    setSelectedCompanyId('');
    setIsModalOpen(true);
  };

  const openEditModal = (section) => {
    setEditingSection(section);
    setSelectedCompanyId(String(section.companyId));
    setIsModalOpen(true);
  };

  const handleSubmit = (formData) => {
    startTransition(async () => {
      if (editingSection) {
        await updateSection(editingSection.id, formData);
        toast.success('Section Updated', `${formData.get('name')} has been updated.`);
      } else {
        await createSection(formData);
        toast.success('Section Added', `${formData.get('name')} has been created.`);
      }
      setIsModalOpen(false);
      setEditingSection(null);
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteSection(deleteTarget.id);
      toast.success('Section Deleted', `${deleteTarget.name} was removed.`);
      setDeleteTarget(null);
    });
  };

  const columns = [
    {
      key: 'name',
      header: 'SECTION NAME',
      render: (row) => (
        <div className="flex items-center gap-3.5">
          {/* Section Soft Icon Box */}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFC85C]/25 text-[#16115E]">
            <Puzzle className="h-5 w-5" />
          </div>

          {/* Section Name + Ref Slug */}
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
      key: 'hierarchy',
      header: 'HIERARCHY (DEPARTMENT & COMPANY)',
      render: (row) => (
        <div>
          <div className="flex items-center gap-1.5 font-semibold text-[#16115E]">
            <Network className="h-3.5 w-3.5 shrink-0 text-[#3730AA]" />
            <span>{row.departmentName}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-1 pl-1 text-xs text-slate-400">
            <CornerDownRight className="h-3 w-3 shrink-0 text-slate-300" />
            <span>
              Company:{' '}
              <strong className="font-medium text-slate-600">
                {row.companyName}
              </strong>
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'remarks',
      header: 'REMARKS',
      render: (row) =>
        row.remarks ? (
          <span className="text-sm text-slate-600">{row.remarks}</span>
        ) : (
          <span className="text-xs italic text-slate-400">No remarks</span>
        ),
    },
    {
      key: 'employeesCount',
      header: 'EMPLOYEES',
      align: 'center',
      render: (row) => (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#3730AA]/10 text-xs font-bold text-[#3730AA]">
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
            title="Edit Section"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
          >
            <SquarePen className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            disabled={isPending}
            title="Delete Section"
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
        searchKeys={['name', 'refSlug', 'departmentName', 'companyName', 'remarks']}
        searchPlaceholder="Search by section or department..."
        addLabel="Add Section"
        onAddClick={openAddModal}
        itemLabel="sections"
        emptyMessage="No sections found. Click '+ Add Section' to create one."
      />

      {/* Add / Edit Section Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSection ? 'Edit Section' : 'Add Section'}
      >
        <form action={handleSubmit} className="space-y-4">
          {/* 1. Filter by Company */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Company
            </label>
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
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

          {/* 2. Department (filtered by selected Company) */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Department
            </label>
            <select
              key={selectedCompanyId}
              name="departmentId"
              defaultValue={editingSection?.departmentId || ''}
              required
              disabled={!selectedCompanyId}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15 disabled:bg-slate-50 disabled:text-slate-400"
            >
              <option value="" disabled>
                {selectedCompanyId
                  ? '-- Select Department --'
                  : '-- Select Company First --'}
              </option>
              {filteredDepartments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Section Name */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Section Name
            </label>
            <input
              name="name"
              defaultValue={editingSection?.name || ''}
              placeholder="e.g., Accounts & Audit"
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
            />
          </div>

          {/* 4. Remarks */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Remarks (Optional)
            </label>
            <input
              name="remarks"
              defaultValue={editingSection?.remarks || ''}
              placeholder="Optional notes or remarks..."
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
                : editingSection
                ? 'Update Section'
                : 'Save Section'}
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
        title="Delete Section"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
      />
    </>
  );
}