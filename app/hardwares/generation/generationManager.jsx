'use client';

import { useState, useTransition, useMemo } from 'react';
import { SquarePen, Trash2 } from 'lucide-react';
import CrudTableCard from '@/app/components/ui/CrudTableCard';
import Modal from '@/app/components/ui/Modal';
import ConfirmModal from '@/app/components/ui/ConfirmModal';
import { useToast } from '@/app/components/ui/ToastProvider';
import {
  createGeneration,
  updateGeneration,
  deleteGeneration,
} from '@/app/actions/generationActions';

export default function GenerationManager({ initialData }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGen, setEditingGen] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  // Attach SL index
  const tableRows = useMemo(() => {
    return initialData.map((item, idx) => ({ ...item, sl: idx + 1 }));
  }, [initialData]);

  const openAddModal = () => {
    setEditingGen(null);
    setIsModalOpen(true);
  };

  const openEditModal = (gen) => {
    setEditingGen(gen);
    setIsModalOpen(true);
  };

  const handleSubmit = (formData) => {
    startTransition(async () => {
      if (editingGen) {
        await updateGeneration(editingGen.id, formData);
        toast.success('Generation Updated', `${formData.get('name')} has been updated.`);
      } else {
        await createGeneration(formData);
        toast.success('Generation Added', `${formData.get('name')} has been added.`);
      }
      setIsModalOpen(false);
      setEditingGen(null);
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteGeneration(deleteTarget.id);
      toast.success('Generation Deleted', `${deleteTarget.name} was removed.`);
      setDeleteTarget(null);
    });
  };

  const columns = [
    {
      key: 'sl',
      header: 'SL',
      render: (row) => (
        <span className="text-xs font-semibold text-slate-400">{row.sl}</span>
      ),
    },
    {
      key: 'name',
      header: 'GENERATION NAME',
      render: (row) => (
        <span className="font-bold text-[#16115E]">{row.name}</span>
      ),
    },
    {
      key: 'remarks',
      header: 'REMARKS',
      render: (row) =>
        row.remarks ? (
          <span className="text-sm text-slate-600">{row.remarks}</span>
        ) : (
          <span className="text-slate-400">-</span>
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
            title="Edit Generation"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
          >
            <SquarePen className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            disabled={isPending}
            title="Delete Generation"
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
        data={tableRows}
        columns={columns}
        searchKeys={['name', 'remarks']}
        searchPlaceholder="Search generation or remarks..."
        addLabel="Add Generation"
        onAddClick={openAddModal}
        itemLabel="generations"
        emptyMessage="No generations found. Click '+ Add Generation' to create one."
      />

      {/* Add / Edit Generation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingGen ? 'Edit Generation' : 'Add Generation'}
      >
        <form action={handleSubmit} className="space-y-4">
          {/* Generation Name * */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Generation Name <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="name"
              defaultValue={editingGen?.name || ''}
              placeholder="e.g., 10th Gen, 12th Gen, M3, Ryzen 7"
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
            />
          </div>

          {/* Remarks */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Remarks
            </label>
            <textarea
              name="remarks"
              rows={3}
              defaultValue={editingGen?.remarks || ''}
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
                : editingGen
                ? 'Update Generation'
                : 'Save Generation'}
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
        title="Delete Generation"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
      />
    </>
  );
}