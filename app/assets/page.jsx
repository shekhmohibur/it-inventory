import { Suspense } from 'react';
import { db } from '@/db';
import { assets, employees } from '@/db/schema';
import { desc } from 'drizzle-orm';
import { addAsset, assignAsset, deleteAsset } from '@/app/actions/assetActions';
import StatusBadge from '@/app/components/ui/StatusBadge';
import DataTable from '@/app/components/ui/DataTable';
import { Trash2, Plus } from 'lucide-react';

async function AssetsManager() {
  const [inventory, staff] = await Promise.all([
    db
      .select({
        id: assets.id,
        assetTag: assets.assetTag,
        name: assets.name,
        category: assets.category,
        serialNumber: assets.serialNumber,
        status: assets.status,
        assignedTo: assets.assignedTo,
      })
      .from(assets)
      .orderBy(desc(assets.id)),
    db.select().from(employees),
  ]);

  const columns = [
    {
      key: 'assetTag',
      header: 'Tag',
      render: (row) => (
        <span className="rounded bg-[#3730AA]/10 px-2 py-1 font-mono text-xs font-bold text-[#3730AA]">
          {row.assetTag}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Device',
      render: (row) => <span className="font-semibold text-[#16115E]">{row.name}</span>,
    },
    { key: 'category', header: 'Category' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'assign',
      header: 'Assign Employee',
      render: (row) => (
        <form
          action={async (formData) => {
            'use server';
            await assignAsset(row.id, formData.get('employeeId'));
          }}
          className="flex items-center gap-2"
        >
          <select
            name="employeeId"
            defaultValue={row.assignedTo || ''}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="">-- Unassigned --</option>
            {staff.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-[#3730AA] px-2.5 py-1 text-xs font-medium text-white transition hover:bg-[#16115E]"
          >
            Save
          </button>
        </form>
      ),
    },
    {
      key: 'actions',
      header: 'Delete',
      align: 'right',
      render: (row) => (
        <form
          action={async () => {
            'use server';
            await deleteAsset(row.id);
          }}
        >
          <button
            type="submit"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#FF653F]/10 hover:text-[#FF653F]"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </form>
      ),
    },
  ];

  return (
    <>
      <section className="rounded-xl border border-slate-200 border-t-4 border-t-[#3730AA] bg-white p-4 shadow-sm sm:p-6">
        <h2 className="mb-4 text-base font-bold text-[#16115E]">Register New Asset</h2>
        <form action={addAsset} className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
          <input
            name="assetTag"
            placeholder="Tag (IT-001)"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          />
          <input
            name="name"
            placeholder="Device Name"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          />
          <select
            name="category"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          >
            <option value="Laptop">Laptop</option>
            <option value="Monitor">Monitor</option>
            <option value="Phone">Phone</option>
            <option value="Peripheral">Peripheral</option>
          </select>
          <input
            name="serialNumber"
            placeholder="Serial Number"
            required
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#16115E] focus:border-[#3730AA] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#FF653F] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e5532f] sm:col-span-2 lg:col-span-1"
          >
            <Plus className="h-4 w-4" />
            Add Asset
          </button>
        </form>
      </section>

      <DataTable columns={columns} data={inventory} emptyMessage="No assets registered yet." />
    </>
  );
}

export default function AssetsPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
      <AssetsManager />
    </Suspense>
  );
}