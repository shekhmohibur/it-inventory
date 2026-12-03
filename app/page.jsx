import { Suspense } from 'react';
import Link from 'next/link';
import { db } from '@/db';
import { assets, employees } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { Laptop, CheckCircle, UserCheck, Wrench, Plus } from 'lucide-react';
import StatCard from '@/app/components/ui/StatCard';
import StatusBadge from '@/app/components/ui/StatusBadge';
import DataTable from '@/app/components/ui/DataTable';

async function DashboardContent() {
  const inventory = await db
    .select({
      id: assets.id,
      assetTag: assets.assetTag,
      name: assets.name,
      category: assets.category,
      serialNumber: assets.serialNumber,
      status: assets.status,
      assigneeName: employees.name,
    })
    .from(assets)
    .leftJoin(employees, eq(assets.assignedTo, employees.id))
    .orderBy(desc(assets.id));

  const columns = [
    {
      key: 'assetTag',
      header: 'Asset Tag',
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
      key: 'serialNumber',
      header: 'Serial #',
      render: (row) => <span className="font-mono text-xs text-slate-500">{row.serialNumber}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'assigneeName',
      header: 'Assigned To',
      render: (row) => row.assigneeName || <span className="text-slate-400">Unassigned</span>,
    },
  ];

  return (
    <>
      {/* Responsive Header Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#16115E] sm:text-2xl">Inventory Summary</h2>
          <p className="text-xs text-slate-500 sm:text-sm">
            Live overview of company hardware and allocation.
          </p>
        </div>
        <Link
          href="/assets"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FF653F] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e5532f] sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Manage Assets
        </Link>
      </div>

      {/* Responsive KPI Cards: 1 col mobile -> 2 col tablet -> 4 col desktop */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard title="Total Assets" value={inventory.length} icon={Laptop} variant="dark" />
        <StatCard
          title="Available"
          value={inventory.filter((i) => i.status === 'available').length}
          icon={CheckCircle}
          variant="gold"
        />
        <StatCard
          title="Assigned"
          value={inventory.filter((i) => i.status === 'assigned').length}
          icon={UserCheck}
          variant="primary"
        />
        <StatCard
          title="Maintenance"
          value={inventory.filter((i) => i.status === 'maintenance').length}
          icon={Wrench}
          variant="coral"
        />
      </div>

      <DataTable
        columns={columns}
        data={inventory}
        emptyMessage="No assets in database yet. Tap 'Manage Assets' to register hardware."
      />
    </>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
      <DashboardContent />
    </Suspense>
  );
}