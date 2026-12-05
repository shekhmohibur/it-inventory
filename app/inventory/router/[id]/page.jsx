import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import {
  routers,
  routerMaintenanceLogs,
  routerDocuments,
  companies,
  departments,
  sections,
  brands,
  models,
} from '@/db/schema';
import { desc, eq } from 'drizzle-orm';
import RouterDetailView from './RouterDetailView';

async function RouterDetailContent({ id }) {
  const numericId = Number(id);
  if (Number.isNaN(numericId)) notFound();

  const [[routerAsset], maintenanceLogs, documents] = await Promise.all([
    db
      .select({
        id: routers.id,
        routerTag: routers.routerTag,
        routerName: routers.routerName,
        routerIpAddress: routers.routerIpAddress,
        routingIpAddress: routers.routingIpAddress,
        routerMacAddress: routers.routerMacAddress,
        routerType: routers.routerType,
        wifiName: routers.wifiName,
        wifiPassword: routers.wifiPassword,
        adminUsername: routers.adminUsername,
        adminPassword: routers.adminPassword,
        purchaseDate: routers.purchaseDate,
        warrantyDays: routers.warrantyDays,
        purchaseInvoiceNo: routers.purchaseInvoiceNo,
        status: routers.status,
        remarks: routers.remarks,
        createdAt: routers.createdAt,
        companyName: companies.name,
        departmentName: departments.name,
        sectionName: sections.name,
        brandName: brands.name,
        modelName: models.name,
      })
      .from(routers)
      .innerJoin(sections, eq(routers.sectionId, sections.id))
      .innerJoin(departments, eq(sections.departmentId, departments.id))
      .innerJoin(companies, eq(sections.companyId, companies.id))
      .leftJoin(brands, eq(routers.brandId, brands.id))
      .leftJoin(models, eq(routers.modelId, models.id))
      .where(eq(routers.id, numericId)),
    db
      .select()
      .from(routerMaintenanceLogs)
      .where(eq(routerMaintenanceLogs.routerId, numericId))
      .orderBy(desc(routerMaintenanceLogs.id)),
    db
      .select()
      .from(routerDocuments)
      .where(eq(routerDocuments.routerId, numericId))
      .orderBy(desc(routerDocuments.id)),
  ]);

  if (!routerAsset) notFound();

  return (
    <RouterDetailView
      routerAsset={routerAsset}
      maintenanceLogs={maintenanceLogs}
      documents={documents}
    />
  );
}

export default async function RouterDetailPage({ params }) {
  const { id } = await params;

  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
      <RouterDetailContent id={id} />
    </Suspense>
  );
}