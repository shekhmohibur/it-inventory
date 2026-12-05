import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { ethernets } from '@/db/schema';
import { eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import EthernetForm from '../../EthernetForm';
import { getRouterFormOptions } from '../../../router/getRouterFormOptions';

async function EditEthernetContent({ id }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const [[record], options] = await Promise.all([
    db.select().from(ethernets).where(eq(ethernets.id, numericId)),
    getRouterFormOptions(),
  ]);

  if (!record) notFound();

  return <EthernetForm initialData={record} options={options} />;
}

export default async function EditEthernetPage({ params }) {
  const { id } = await params;

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/ethernet' },
          { label: 'Edit Switch Asset' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <EditEthernetContent id={id} />
      </Suspense>
    </div>
  );
}