import { Suspense } from 'react';
import { db } from '@/db';
import { rams } from '@/db/schema';
import { asc } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import RamManager from './RamManager';

async function RamData() {
  const rows = await db
    .select()
    .from(rams)
    .orderBy(asc(rams.name));

  return <RamManager initialData={rows} />;
}

export default function RamPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Hardwares' },
          { label: 'RAM' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <RamData />
      </Suspense>
    </div>
  );
}