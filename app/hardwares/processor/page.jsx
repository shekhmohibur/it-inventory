import { Suspense } from 'react';
import { db } from '@/db';
import { processors } from '@/db/schema';
import { asc } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import ProcessorManager from './ProcessorManager';

async function ProcessorData() {
  const rows = await db
    .select()
    .from(processors)
    .orderBy(asc(processors.name));

  return <ProcessorManager initialData={rows} />;
}

export default function ProcessorPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Hardwares' },
          { label: 'Processor' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <ProcessorData />
      </Suspense>
    </div>
  );
}