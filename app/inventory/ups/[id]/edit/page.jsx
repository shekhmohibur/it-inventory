import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { upsUnits } from '@/db/schema';
import { eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import UpsForm from '../../UpsForm';
import { getUpsFormOptions } from '../../getUpsFormOptions';

async function EditUpsContent({ id }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const [[record], options] = await Promise.all([
    db.select().from(upsUnits).where(eq(upsUnits.id, numericId)),
    getUpsFormOptions(),
  ]);

  if (!record) notFound();

  return <UpsForm initialData={record} options={options} />;
}

export default async function EditUpsPage({ params }) {
  const { id } = await params;

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/ups' },
          { label: 'Edit UPS' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <EditUpsContent id={id} />
      </Suspense>
    </div>
  );
}