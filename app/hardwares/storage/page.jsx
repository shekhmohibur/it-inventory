import { Suspense } from 'react';
import { db } from '@/db';
import { storages } from '@/db/schema';
import { asc } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import StorageManager from './StorageManager';

async function StorageData() {
  const rows = await db
    .select()
    .from(storages)
    .orderBy(asc(storages.name));

  return <StorageManager initialData={rows} />;
}

export default function StoragePage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Hardwares' },
          { label: 'Storage' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <StorageData />
      </Suspense>
    </div>
  );
}