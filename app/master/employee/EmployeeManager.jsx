'use client';

import { useState, useTransition, useMemo } from 'react';
import {
  SquarePen,
  Trash2,
  Building2,
  Puzzle,
  Phone,
  Mail,
  Copy,
  Filter,
} from 'lucide-react';
import CrudTableCard from '@/app/components/ui/CrudTableCard';
import Modal from '@/app/components/ui/Modal';
import ConfirmModal from '@/app/components/ui/ConfirmModal';
import { useToast } from '@/app/components/ui/ToastProvider';
import {
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '@/app/actions/employeeActions';

const statusConfig = {
  active: {
    label: 'Active',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  },
  inactive: {
    label: 'Inactive',
    dot: 'bg-slate-400',
    pill: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  },
  on_leave: {
    label: 'On Leave',
    dot: 'bg-[#FFC85C]',
    pill: 'bg-[#FFC85C]/25 text-[#16115E] ring-1 ring-[#FFC85C]',
  },
  resigned: {
    label: 'Resigned',
    dot: 'bg-[#FF653F]',
    pill: 'bg-[#FF653F]/15 text-[#FF653F] ring-1 ring-[#FF653F]/30',
  },
};

function formatJoinDate(dateStr) {
  if (!dateStr) return 'N/A';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export default function EmployeeManager({
  initialData,
  companiesList,
  departmentsList,
  sectionsList,
}) {
  // Top Filter Bar State
  const [filterCompany, setFilterCompany] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({
    companyId: '',
    departmentId: '',
    sectionId: '',
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);
  const [modalCompanyId, setModalCompanyId] = useState('');
  const [modalDeptId, setModalDeptId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [isPending, startTransition] = useTransition();
  const toast = useToast();

  // Cascading lists for Top Filter Bar
  const topFilteredDepts = useMemo(() => {
    if (!filterCompany) return departmentsList;
    return departmentsList.filter(
      (d) => String(d.companyId) === String(filterCompany)
    );
  }, [departmentsList, filterCompany]);

  const topFilteredSections = useMemo(() => {
    return sectionsList.filter((s) => {
      if (filterCompany && String(s.companyId) !== String(filterCompany))
        return false;
      if (filterDept && String(s.departmentId) !== String(filterDept))
        return false;
      return true;
    });
  }, [sectionsList, filterCompany, filterDept]);

  // Cascading lists for Add / Edit Modal
  const modalFilteredDepts = useMemo(() => {
    if (!modalCompanyId) return [];
    return departmentsList.filter(
      (d) => String(d.companyId) === String(modalCompanyId)
    );
  }, [departmentsList, modalCompanyId]);

  const modalFilteredSections = useMemo(() => {
    if (!modalDeptId) return [];
    return sectionsList.filter(
      (s) => String(s.departmentId) === String(modalDeptId)
    );
  }, [sectionsList, modalDeptId]);

  // Apply dropdown filters to table rows
  const filteredRows = useMemo(() => {
    return initialData
      .filter((emp) => {
        if (
          appliedFilters.companyId &&
          String(emp.companyId) !== String(appliedFilters.companyId)
        ) {
          return false;
        }
        if (
          appliedFilters.departmentId &&
          String(emp.departmentId) !== String(appliedFilters.departmentId)
        ) {
          return false;
        }
        if (
          appliedFilters.sectionId &&
          String(emp.sectionId) !== String(appliedFilters.sectionId)
        ) {
          return false;
        }
        return true;
      })
      .map((emp, index) => ({ ...emp, rowNumber: index + 1 }));
  }, [initialData, appliedFilters]);

  const applyTopFilters = () => {
    setAppliedFilters({
      companyId: filterCompany,
      departmentId: filterDept,
      sectionId: filterSection,
    });
  };

  const openAddModal = () => {
    setEditingEmp(null);
    setModalCompanyId('');
    setModalDeptId('');
    setIsModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingEmp(emp);
    setModalCompanyId(emp.companyId ? String(emp.companyId) : '');
    setModalDeptId(emp.departmentId ? String(emp.departmentId) : '');
    setIsModalOpen(true);
  };

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    toast.success('Copied', `Employee code ${code} copied to clipboard.`);
  };

  const handleSubmit = (formData) => {
    startTransition(async () => {
      if (editingEmp) {
        await updateEmployee(editingEmp.id, formData);
        toast.success('Employee Updated', `${formData.get('name')} has been updated.`);
      } else {
        await createEmployee(formData);
        toast.success('Employee Added', `${formData.get('name')} has been registered.`);
      }
      setIsModalOpen(false);
      setEditingEmp(null);
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteEmployee(deleteTarget.id);
      toast.success('Employee Deleted', `${deleteTarget.name} was removed.`);
      setDeleteTarget(null);
    });
  };

  const columns = [
    {
      key: 'rowNumber',
      header: '#',
      align: 'center',
      render: (row) => (
        <span className="text-xs font-semibold text-slate-400">
          {row.rowNumber}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'EMPLOYEE DETAILS',
      render: (row) => (
        <div>
          <div className="font-bold text-[#16115E]">{row.name}</div>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-[#16115E]">
              {row.employeeCode}
            </span>
            <button
              type="button"
              onClick={() => handleCopyCode(row.employeeCode)}
              title="Copy Employee Code"
              className="rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#3730AA]"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ),
    },
    {
      key: 'companyDept',
      header: 'COMPANY & DEPT',
      render: (row) => (
        <div>
          <div className="flex items-center gap-1.5 text-sm">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="font-bold text-[#16115E]">{row.companyName}</span>
            {row.departmentName && (
              <>
                <span className="text-slate-300">/</span>
                <span className="font-medium text-slate-600">
                  {row.departmentName}
                </span>
              </>
            )}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs">
            <Puzzle className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span className="font-medium text-slate-600">
              {row.sectionName || 'No Section'}
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-500">{row.designation}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'contactNumber',
      header: 'CONTACT',
      render: (row) => (
        <div className="space-y-0.5 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-[#16115E]">
            <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>{row.contactNumber}</span>
          </div>
          {(row.officeEmail || row.personalEmail) && (
            <div className="flex items-center gap-1.5 text-slate-400">
              <Mail className="h-3 w-3 shrink-0" />
              <span className="max-w-[180px] truncate">
                {row.officeEmail || row.personalEmail}
              </span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'STATUS',
      render: (row) => {
        const cfg = statusConfig[row.status] || statusConfig.active;
        return (
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cfg.pill}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
              {cfg.label}
            </span>
            <div className="mt-1 text-[11px] text-slate-400">
              Joined: {formatJoinDate(row.joiningDate)}
            </div>
          </div>
        );
      },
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
            title="Edit Employee"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#3730AA]/10 hover:text-[#3730AA]"
          >
            <SquarePen className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            disabled={isPending}
            title="Delete Employee"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#FF653F]/10 hover:text-[#FF653F] disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  // Top Filter Dropdowns + Filter Button
  const filterToolbar = (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <select
        value={filterCompany}
        onChange={(e) => {
          setFilterCompany(e.target.value);
          setFilterDept('');
          setFilterSection('');
        }}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
      >
        <option value="">-- All Companies --</option>
        {companiesList.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        value={filterDept}
        onChange={(e) => {
          setFilterDept(e.target.value);
          setFilterSection('');
        }}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
      >
        <option value="">-- All Departments --</option>
        {topFilteredDepts.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>

      <select
        value={filterSection}
        onChange={(e) => setFilterSection(e.target.value)}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#16115E] focus:border-[#3730AA] focus:outline-none"
      >
        <option value="">-- All Sections --</option>
        {topFilteredSections.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={applyTopFilters}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#3730AA] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#16115E]"
      >
        <Filter className="h-3.5 w-3.5" />
        Filter
      </button>
    </div>
  );

  return (
    <>
      <CrudTableCard
        data={filteredRows}
        columns={columns}
        searchKeys={[
          'employeeCode',
          'name',
          'companyName',
          'departmentName',
          'sectionName',
          'designation',
          'contactNumber',
          'officeEmail',
          'personalEmail',
        ]}
        searchPlaceholder="Search employees..."
        addLabel="Add Employee"
        onAddClick={openAddModal}
        itemLabel="employees"
        emptyMessage="No employees found. Click '+ Add Employee' to register staff."
        toolbarExtra={filterToolbar}
      />

      {/* Add / Edit Employee Information Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEmp ? 'Edit Employee Information' : 'Employee Information'}
        maxWidth="max-w-2xl"
      >
        <form action={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Employee Code * */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16115E]">
                Employee Code <span className="text-[#FF653F]">*</span>
              </label>
              <input
                name="employeeCode"
                defaultValue={editingEmp?.employeeCode || ''}
                placeholder="Enter Employee Code (e.g., EMP-1001)"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
              />
            </div>

            {/* Employee Name * */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16115E]">
                Employee Name <span className="text-[#FF653F]">*</span>
              </label>
              <input
                name="name"
                defaultValue={editingEmp?.name || ''}
                placeholder="Enter Full Name"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
              />
            </div>

            {/* Company * */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16115E]">
                Company <span className="text-[#FF653F]">*</span>
              </label>
              <select
                name="companyId"
                value={modalCompanyId}
                onChange={(e) => {
                  setModalCompanyId(e.target.value);
                  setModalDeptId('');
                }}
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
              >
                <option value="" disabled>
                  ---------
                </option>
                {companiesList.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.shortName})
                  </option>
                ))}
              </select>
            </div>

            {/* Department */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16115E]">
                Department
              </label>
              <select
                name="departmentId"
                value={modalDeptId}
                onChange={(e) => setModalDeptId(e.target.value)}
                disabled={!modalCompanyId}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15 disabled:bg-slate-50 disabled:text-slate-400"
              >
                <option value="">---------</option>
                {modalFilteredDepts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Section */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16115E]">
                Section
              </label>
              <select
                key={modalDeptId}
                name="sectionId"
                defaultValue={editingEmp?.sectionId || ''}
                disabled={!modalDeptId}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15 disabled:bg-slate-50 disabled:text-slate-400"
              >
                <option value="">---------</option>
                {modalFilteredSections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Designation * */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16115E]">
                Designation <span className="text-[#FF653F]">*</span>
              </label>
              <input
                name="designation"
                defaultValue={editingEmp?.designation || ''}
                placeholder="Enter Designation"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
              />
            </div>

            {/* Contact Number * */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16115E]">
                Contact Number <span className="text-[#FF653F]">*</span>
              </label>
              <input
                name="contactNumber"
                defaultValue={editingEmp?.contactNumber || ''}
                placeholder="Enter Phone Number"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
              />
            </div>

            {/* Personal Email */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16115E]">
                Personal Email
              </label>
              <input
                name="personalEmail"
                type="email"
                defaultValue={editingEmp?.personalEmail || ''}
                placeholder="Personal Email Address"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
              />
            </div>

            {/* Office Email */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16115E]">
                Office Email
              </label>
              <input
                name="officeEmail"
                type="email"
                defaultValue={editingEmp?.officeEmail || ''}
                placeholder="Office Email Address"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
              />
            </div>

            {/* Joining Date * */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#16115E]">
                Joining Date <span className="text-[#FF653F]">*</span>
              </label>
              <input
                name="joiningDate"
                type="date"
                defaultValue={editingEmp?.joiningDate || ''}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
              />
            </div>

            {/* Status * */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#16115E]">
                Status <span className="text-[#FF653F]">*</span>
              </label>
              <select
                name="status"
                defaultValue={editingEmp?.status || 'active'}
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none focus:ring-2 focus:ring-[#3730AA]/15"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="on_leave">On Leave</option>
                <option value="resigned">Resigned</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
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
                : editingEmp
                ? 'Update Employee'
                : 'Save Employee'}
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
        title="Delete Employee"
        message={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.employeeCode})?`}
      />
    </>
  );
}