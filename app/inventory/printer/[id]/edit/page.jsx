import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { printers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import PrinterForm from '../../PrinterForm';
import { getRouterFormOptions } from '../../../router/getRouterFormOptions';

async function EditPrinterContent({ id }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const [[record], options] = await Promise.all([
    db.select().from(printers).where(eq(printers.id, numericId)),
    getRouterFormOptions(),
  ]);

  if (!record) notFound();

  return <PrinterForm initialData={record} options={options} />;
}

export default async function EditPrinterPage({ params }) {
  const { id } = await params;

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/printer' },
          { label: 'Edit Printer Asset' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <EditPrinterContent id={id} />
      </Suspense>
    </div>
  );
}