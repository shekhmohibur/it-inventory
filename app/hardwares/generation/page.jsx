import { Suspense } from 'react';
import { db } from '@/db';
import { generations } from '@/db/schema';
import { asc } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import GenerationManager from './generationManager';


async function GenerationData() {
  const rows = await db
    .select()
    .from(generations)
    .orderBy(asc(generations.name));

  return <GenerationManager initialData={rows} />;
}

export default function GenerationPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Hardwares' },
          { label: 'Generation' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <GenerationData />
      </Suspense>
    </div>
  );
}