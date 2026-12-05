import { Suspense } from 'react';
import { db } from '@/db';
import {
  ethernets,
  companies,
  departments,
  sections,
  brands,
  models,
} from '@/db/schema';
import { asc, desc, eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import EthernetManager from './EthernetManager';

async function EthernetData() {
  const [rows, companyList, deptList, sectionList, brandList] =
    await Promise.all([
      db
        .select({
          id: ethernets.id,
          ethernetTag: ethernets.ethernetTag,
          ethernetName: ethernets.ethernetName,
          ethernetType: ethernets.ethernetType,
          ethernetPorts: ethernets.ethernetPorts,
          purchaseDate: ethernets.purchaseDate,
          purchaseInvoiceNo: ethernets.purchaseInvoiceNo,
          warrantyDays: ethernets.warrantyDays,
          status: ethernets.status,
          remarks: ethernets.remarks,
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
        .from(ethernets)
        .leftJoin(sections, eq(ethernets.sectionId, sections.id))
        .leftJoin(departments, eq(sections.departmentId, departments.id))
        .leftJoin(companies, eq(sections.companyId, companies.id))
        .leftJoin(brands, eq(ethernets.brandId, brands.id))
        .leftJoin(models, eq(ethernets.modelId, models.id))
        .orderBy(desc(ethernets.id)),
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
    <EthernetManager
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

export default function EthernetInventoryPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory' },
          { label: 'Ethernet' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <EthernetData />
      </Suspense>
    </div>
  );
}