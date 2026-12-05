import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { machines } from '@/db/schema';
import { eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import MachineForm from '../../MachineForm';
import { getRouterFormOptions } from '../../../router/getRouterFormOptions';

async function EditMachineContent({ id }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const [[record], options] = await Promise.all([
    db.select().from(machines).where(eq(machines.id, numericId)),
    getRouterFormOptions(),
  ]);

  if (!record) notFound();

  return <MachineForm initialData={record} options={options} />;
}

export default async function EditMachinePage({ params }) {
  const { id } = await params;

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/machine' },
          { label: 'Edit Punch Machine' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <EditMachineContent id={id} />
      </Suspense>
    </div>
  );
}