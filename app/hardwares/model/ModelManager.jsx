'use client';

import { useState, useTransition, useMemo } from 'react';
import { SquarePen, Trash2 } from 'lucide-react';
import CrudTableCard from '@/app/components/ui/CrudTableCard';
import Modal from '@/app/components/ui/Modal';
import ConfirmModal from '@/app/components/ui/ConfirmModal';
import { useToast } from '@/app/components/ui/ToastProvider';
import {
  createModel,
  updateModel,
  deleteModel,
} from '@/app/actions/modelActions';

const DEFAULT_CATEGORIES = [
  'Computer',
  'Laptop',
  'Monitor',
  'Printer',
  'Scanner',
  'Networking',
  'UPS / Power',
  'Peripheral',
  'Phone / Tablet',
  'Server',
  'Software / License',
];

export default function ModelManager({ initialData }) {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingModel, setEditingModel] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  // Merge default categories with any existing DB categories
  const categoryOptions = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    initialData.forEach((m) => {
      if (m.category) set.add(m.category);
    });
    return Array.from(set);
  }, [initialData]);

  // Filter rows by Category dropdown and attach SL index
  const filteredRows = useMemo(() => {
    return initialData
      .filter((item) =>
        selectedCategory ? item.category === selectedCategory : true
      )
      .map((item, idx) => ({ ...item, sl: idx + 1 }));
  }, [initialData, selectedCategory]);

  const openAddModal = () => {
    setEditingModel(null);
    setIsModalOpen(true);
  };

  const openEditModal = (model) => {
    setEditingModel(model);
    setIsModalOpen(true);
  };

  const handleSubmit = (formData) => {
    startTransition(async () => {
      if (editingModel) {
        await updateModel(editingModel.id, formData);
        toast.success('Model Updated', `${formData.get('name')} has been updated.`);
      } else {
        await createModel(formData);
        toast.success('Model Added', `${formData.get('name')} has been added.`);
      }
      setIsModalOpen(false);
      setEditingModel(null);
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteModel(deleteTarget.id);
      toast.success('Model Deleted', `${deleteTarget.name} was removed.`);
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
      header: 'MODEL NAME',
      render: (row) => (
        <span className="font-bold text-[#16115E]">{row.name}</span>
      ),
    },
    {
      key: 'category',
      header: 'CATEGORY',
      render: (row) => (
        <span className="inline-flex items-center rounded-md bg-[#3730AA]/10 px-2.5 py-1 text-xs font-semibold text-[#3730AA]">
          {row.category}
        </span>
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
            title="Edit Model"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
          >
            <SquarePen className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            disabled={isPending}
            title="Delete Model"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#FF653F]/10 hover:text-[#FF653F] disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  // Category Dropdown Filter placed next to Search Bar
  const categoryFilter = (
    <select
      value={selectedCategory}
      onChange={(e) => setSelectedCategory(e.target.value)}
      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15 sm:w-44 print:hidden"
    >
      <option value="">All Categories</option>
      {categoryOptions.map((cat) => (
        <option key={cat} value={cat}>
          {cat}
        </option>
      ))}
    </select>
  );

  return (
    <>
      <CrudTableCard
        data={filteredRows}
        columns={columns}
        searchKeys={['name', 'category', 'remarks']}
        searchPlaceholder="Search model or remarks..."
        addLabel="Add Model"
        onAddClick={openAddModal}
        itemLabel="models"
        emptyMessage="No models found. Click '+ Add Model' to create one."
        toolbarExtra={categoryFilter}
      />

      {/* Add / Edit Model Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingModel ? 'Edit Model' : 'Add Model'}
      >
        <form action={handleSubmit} className="space-y-4">
          {/* Category * */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Category <span className="text-[#FF653F]">*</span>
            </label>
            <select
              name="category"
              defaultValue={editingModel?.category || ''}
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
            >
              <option value="" disabled>
                -- Select Category --
              </option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Model Name * */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
              Model Name <span className="text-[#FF653F]">*</span>
            </label>
            <input
              name="name"
              defaultValue={editingModel?.name || ''}
              placeholder="e.g., OptiPlex 7010, ThinkPad T14, LaserJet Pro"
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
              defaultValue={editingModel?.remarks || ''}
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
                : editingModel
                ? 'Update Model'
                : 'Save Model'}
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
        title="Delete Model"
        message={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.category})?`}
      />
    </>
  );
}