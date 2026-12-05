import { Suspense } from 'react';
import { db } from '@/db';
import {
  upsUnits,
  upsMaintenanceLogs,
  upsDocuments,
  sections,
  computers,
  employees,
  brands,
  models,
} from '@/db/schema';
import { asc, desc, eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import UpsManager from './UpsManager';

async function UpsData() {
  const [rows, maintLogs, docs, brandList, modelList] = await Promise.all([
    db
      .select({
        id: upsUnits.id,
        upsTag: upsUnits.upsTag,
        upsName: upsUnits.upsName,
        upsType: upsUnits.upsType,
        upsCapacity: upsUnits.upsCapacity,
        purchaseDate: upsUnits.purchaseDate,
        purchaseInvoiceNo: upsUnits.purchaseInvoiceNo,
        warrantyDays: upsUnits.warrantyDays,
        status: upsUnits.status,
        remarks: upsUnits.remarks,
        sectionName: sections.name,
        computerTag: computers.computerTag,
        computerName: computers.computerName,
        employeeName: employees.name,
        brandId: brands.id,
        brandName: brands.name,
        modelId: models.id,
        modelName: models.name,
      })
      .from(upsUnits)
      .leftJoin(sections, eq(upsUnits.sectionId, sections.id))
      .leftJoin(computers, eq(upsUnits.computerId, computers.id))
      .leftJoin(employees, eq(computers.employeeId, employees.id))
      .leftJoin(brands, eq(upsUnits.brandId, brands.id))
      .leftJoin(models, eq(upsUnits.modelId, models.id))
      .orderBy(desc(upsUnits.id)),
    db.select().from(upsMaintenanceLogs).orderBy(desc(upsMaintenanceLogs.id)),
    db.select({ upsId: upsDocuments.upsId }).from(upsDocuments),
    db
      .select({ id: brands.id, name: brands.name })
      .from(brands)
      .orderBy(asc(brands.name)),
    db
      .select({ id: models.id, name: models.name })
      .from(models)
      .orderBy(asc(models.name)),
  ]);

  const logsByUps = maintLogs.reduce((acc, item) => {
    if (!acc[item.upsId]) acc[item.upsId] = [];
    acc[item.upsId].push(item);
    return acc;
  }, {});

  const docCounts = docs.reduce((acc, item) => {
    acc[item.upsId] = (acc[item.upsId] || 0) + 1;
    return acc;
  }, {});

  return (
    <UpsManager
      initialData={rows}
      logsByUps={logsByUps}
      docCounts={docCounts}
      filtersData={{
        brands: brandList,
        models: modelList,
      }}
    />
  );
}

export default function UpsInventoryPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory' },
          { label: 'UPS' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <UpsData />
      </Suspense>
    </div>
  );
}