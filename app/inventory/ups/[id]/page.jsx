import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import {
  upsUnits,
  upsMaintenanceLogs,
  upsDocuments,
  upsAuditHistory,
  brands,
  models,
} from '@/db/schema';
import { desc, eq } from 'drizzle-orm';
import UpsDetailView from './UpsDetailView';

async function UpsDetailContent({ id }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const [[upsAsset], maintenanceLogs, documents, auditHistory] =
    await Promise.all([
      db
        .select({
          id: upsUnits.id,
          upsTag: upsUnits.upsTag,
          upsName: upsUnits.upsName,
          upsType: upsUnits.upsType,
          upsCapacity: upsUnits.upsCapacity,
          status: upsUnits.status,
          brandName: brands.name,
          modelName: models.name,
        })
        .from(upsUnits)
        .leftJoin(brands, eq(upsUnits.brandId, brands.id))
        .leftJoin(models, eq(upsUnits.modelId, models.id))
        .where(eq(upsUnits.id, numericId)),
      db
        .select()
        .from(upsMaintenanceLogs)
        .where(eq(upsMaintenanceLogs.upsId, numericId))
        .orderBy(desc(upsMaintenanceLogs.id)),
      db
        .select()
        .from(upsDocuments)
        .where(eq(upsDocuments.upsId, numericId))
        .orderBy(desc(upsDocuments.id)),
      db
        .select()
        .from(upsAuditHistory)
        .where(eq(upsAuditHistory.upsId, numericId))
        .orderBy(desc(upsAuditHistory.id)),
    ]);

  if (!upsAsset) notFound();

  return (
    <UpsDetailView
      upsAsset={upsAsset}
      maintenanceLogs={maintenanceLogs}
      documents={documents}
      auditHistory={auditHistory}
    />
  );
}

export default async function UpsDetailPage({ params }) {
  const { id } = await params;

  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
      <UpsDetailContent id={id} />
    </Suspense>
  );
}