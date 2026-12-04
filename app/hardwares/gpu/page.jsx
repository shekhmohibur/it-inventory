import { Suspense } from 'react';
import { db } from '@/db';
import { gpus } from '@/db/schema';
import { asc } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import GpuManager from './GpuManager';

async function GpuData() {
  const rows = await db
    .select()
    .from(gpus)
    .orderBy(asc(gpus.name));

  return <GpuManager initialData={rows} />;
}

export default function GpuPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Hardwares' },
          { label: 'GPU' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <GpuData />
      </Suspense>
    </div>
  );
}