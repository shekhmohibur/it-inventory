import { Suspense } from 'react';
import { db } from '@/db';
import { psus } from '@/db/schema';
import { asc } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import PsuManager from './PsuManager';

async function PsuData() {
  const rows = await db
    .select()
    .from(psus)
    .orderBy(asc(psus.name));

  return <PsuManager initialData={rows} />;
}

export default function PsuPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Hardwares' },
          { label: 'PSU' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <PsuData />
      </Suspense>
    </div>
  );
}