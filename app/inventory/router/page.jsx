import { Suspense } from 'react';
import { db } from '@/db';
import {
  routers,
  companies,
  departments,
  sections,
  brands,
  models,
} from '@/db/schema';
import { asc, desc, eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import RouterManager from './RouterManager';

async function RouterData() {
  const [rows, companyList, deptList, sectionList, brandList] =
    await Promise.all([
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
        .from(routers)
        .innerJoin(sections, eq(routers.sectionId, sections.id))
        .innerJoin(departments, eq(sections.departmentId, departments.id))
        .innerJoin(companies, eq(sections.companyId, companies.id))
        .leftJoin(brands, eq(routers.brandId, brands.id))
        .leftJoin(models, eq(routers.modelId, models.id))
        .orderBy(desc(routers.id)),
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
    <RouterManager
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

export default function RouterInventoryPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory' },
          { label: 'Router' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <RouterData />
      </Suspense>
    </div>
  );
}