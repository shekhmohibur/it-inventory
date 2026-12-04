import { Suspense } from 'react';
import { db } from '@/db';
import { brands } from '@/db/schema';
import { asc } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import BrandManager from './BrandManager';

async function BrandData() {
  const rows = await db
    .select()
    .from(brands)
    .orderBy(asc(brands.category), asc(brands.name));

  return <BrandManager initialData={rows} />;
}

export default function BrandPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Hardwares' },
          { label: 'Brand' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <BrandData />
      </Suspense>
    </div>
  );
}