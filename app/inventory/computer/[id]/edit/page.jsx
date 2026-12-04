import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { computers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import ComputerForm from '../../ComputerForm';
import { getComputerFormOptions } from '../../getFormOptions';

async function EditComputerContent({ id }) {
  const [[record], options] = await Promise.all([
    db.select().from(computers).where(eq(computers.id, Number(id))),
    getComputerFormOptions(),
  ]);

  if (!record) notFound();

  return <ComputerForm initialData={record} options={options} />;
}

export default async function EditComputerPage({ params }) {
  const { id } = await params;

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/computer' },
          { label: 'Edit Computer Asset' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <EditComputerContent id={id} />
      </Suspense>
    </div>
  );
}