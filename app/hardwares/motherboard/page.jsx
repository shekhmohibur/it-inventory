import { Suspense } from 'react';
import { db } from '@/db';
import { motherboards } from '@/db/schema';
import { asc } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import MotherboardManager from './MotherboardManager';

async function MotherboardData() {
  const rows = await db
    .select()
    .from(motherboards)
    .orderBy(asc(motherboards.name));

  return <MotherboardManager initialData={rows} />;
}

export default function MotherboardPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Hardwares' },
          { label: 'Motherboard' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <MotherboardData />
      </Suspense>
    </div>
  );
}