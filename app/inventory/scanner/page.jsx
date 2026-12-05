import { Suspense } from 'react';
import { db } from '@/db';
import {
  scanners,
  companies,
  departments,
  sections,
  brands,
  models,
} from '@/db/schema';
import { asc, desc, eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import ScannerManager from './ScannerManager';

async function ScannerData() {
  const [rows, companyList, deptList, sectionList, brandList] =
    await Promise.all([
      db
        .select({
          id: scanners.id,
          scannerTag: scanners.scannerTag,
          scannerName: scanners.scannerName,
          scannerType: scanners.scannerType,
          purchaseDate: scanners.purchaseDate,
          purchaseInvoiceNo: scanners.purchaseInvoiceNo,
          warrantyDays: scanners.warrantyDays,
          status: scanners.status,
          remarks: scanners.remarks,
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
        .from(scanners)
        .leftJoin(sections, eq(scanners.sectionId, sections.id))
        .leftJoin(departments, eq(sections.departmentId, departments.id))
        .leftJoin(companies, eq(sections.companyId, companies.id))
        .leftJoin(brands, eq(scanners.brandId, brands.id))
        .leftJoin(models, eq(scanners.modelId, models.id))
        .orderBy(desc(scanners.id)),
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

  return (
    <ScannerManager
      initialData={rows}
      filtersData={{
        companies: companyList,
        departments: deptList,
        sections: sectionList,
        brands: brandList,
      }}
    />
  );
}

export default function ScannerInventoryPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory' },
          { label: 'Scanner' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <ScannerData />
      </Suspense>
    </div>
  );
}