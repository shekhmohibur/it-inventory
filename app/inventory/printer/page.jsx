import { Suspense } from 'react';
import { db } from '@/db';
import {
  printers,
  printerMaintenanceLogs,
  companies,
  departments,
  sections,
  brands,
  models,
} from '@/db/schema';
import { asc, desc, eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import PrinterManager from './PrinterManager';

async function PrinterData() {
  const [rows, maintRows, companyList, deptList, sectionList, brandList] =
    await Promise.all([
      db
        .select({
          id: printers.id,
          printerTag: printers.printerTag,
          printerName: printers.printerName,
          printerIpAddress: printers.printerIpAddress,
          printerType: printers.printerType,
          tonerModel: printers.tonerModel,
          purchaseDate: printers.purchaseDate,
          warrantyDays: printers.warrantyDays,
          purchaseInvoiceNo: printers.purchaseInvoiceNo,
          status: printers.status,
          remarks: printers.remarks,
          companyId: companies.id,
          companyName: companies.name,
          departmentId: departments.id,
          departmentName: departments.name,
          sectionId: sections.id,
          sectionName: sections.name,
          brandId: brands.id,
          brandName: brands.name,
          modelName: models.name,
        })
        .from(printers)
        .leftJoin(sections, eq(printers.sectionId, sections.id))
        .leftJoin(departments, eq(sections.departmentId, departments.id))
        .leftJoin(companies, eq(sections.companyId, companies.id))
        .leftJoin(brands, eq(printers.brandId, brands.id))
        .leftJoin(models, eq(printers.modelId, models.id))
        .orderBy(desc(printers.id)),
      db
        .select({ printerId: printerMaintenanceLogs.printerId })
        .from(printerMaintenanceLogs),
      db
        .select({ id: companies.id, name: companies.name })
        .from(companies)
        .orderBy(asc(companies.name)),
      db
        .select({
          id: departments.id,
          name: departments.name,
          companyId: departments.companyId,
        })
        .from(departments)
        .orderBy(asc(departments.name)),
      db
        .select({
          id: sections.id,
          name: sections.name,
          companyId: sections.companyId,
          departmentId: sections.departmentId,
        })
        .from(sections)
        .orderBy(asc(sections.name)),
      db
        .select({ id: brands.id, name: brands.name })
        .from(brands)
        .orderBy(asc(brands.name)),
    ]);

  const logCounts = maintRows.reduce((acc, item) => {
    acc[item.printerId] = (acc[item.printerId] || 0) + 1;
    return acc;
  }, {});

  return (
    <PrinterManager
      initialData={rows}
      logCounts={logCounts}
      filtersData={{
        companies: companyList,
        departments: deptList,
        sections: sectionList,
        brands: brandList,
      }}
    />
  );
}

export default function PrinterInventoryPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory' },
          { label: 'Printer' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <PrinterData />
      </Suspense>
    </div>
  );
}