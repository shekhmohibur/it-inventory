import { Suspense } from 'react';
import { db } from '@/db';
import { models } from '@/db/schema';
import { asc } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import ModelManager from './ModelManager';

async function ModelData() {
  const rows = await db
    .select()
    .from(models)
    .orderBy(asc(models.category), asc(models.name));

  return <ModelManager initialData={rows} />;
}

export default function ModelPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Hardwares' },
          { label: 'Model' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <ModelData />
      </Suspense>
    </div>
  );
}