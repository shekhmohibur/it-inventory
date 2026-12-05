import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { scanners } from '@/db/schema';
import { eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import ScannerForm from '../../ScannerForm';
import { getRouterFormOptions } from '../../../router/getRouterFormOptions';

async function EditScannerContent({ id }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const [[record], options] = await Promise.all([
    db.select().from(scanners).where(eq(scanners.id, numericId)),
    getRouterFormOptions(),
  ]);

  if (!record) notFound();

  return <ScannerForm initialData={record} options={options} />;
}

export default async function EditScannerPage({ params }) {
  const { id } = await params;

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/scanner' },
          { label: 'Edit Scanner Asset' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <EditScannerContent id={id} />
      </Suspense>
    </div>
  );
}