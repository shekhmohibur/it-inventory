import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { routers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import RouterForm from '../../RouterForm';
import { getRouterFormOptions } from '../../getRouterFormOptions';

async function EditRouterContent({ id }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const [[record], options] = await Promise.all([
    db.select().from(routers).where(eq(routers.id, numericId)),
    getRouterFormOptions(),
  ]);

  if (!record) {
    notFound();
  }

  return <RouterForm initialData={record} options={options} />;
}

export default async function EditRouterPage({ params }) {
  const resolvedParams = await params;

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/router' },
          { label: 'Edit Router Asset' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <EditRouterContent id={resolvedParams?.id} />
      </Suspense>
    </div>
  );
}