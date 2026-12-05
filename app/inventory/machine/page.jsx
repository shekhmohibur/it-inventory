import { Suspense } from 'react';
import { db } from '@/db';
import {
  machines,
  machineMaintenanceLogs,
  machineDocuments,
  companies,
  departments,
  sections,
  brands,
  models,
} from '@/db/schema';
import { asc, desc, eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import MachineManager from './MachineManager';

async function MachineData() {
  const [
    rows,
    maintLogs,
    docs,
    companyList,
    deptList,
    sectionList,
    brandList,
  ] = await Promise.all([
    db
      .select({
        id: machines.id,
        machineTag: machines.machineTag,
        machineName: machines.machineName,
        location: machines.location,
        gender: machines.gender,
        machineType: machines.machineType,
        serialNumber: machines.serialNumber,
        ipAddress: machines.ipAddress,
        purchaseDate: machines.purchaseDate,
        purchaseInvoiceNo: machines.purchaseInvoiceNo,
        warrantyDays: machines.warrantyDays,
        status: machines.status,
        remarks: machines.remarks,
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
      .from(machines)
      .leftJoin(sections, eq(machines.sectionId, sections.id))
      .leftJoin(departments, eq(sections.departmentId, departments.id))
      .leftJoin(companies, eq(sections.companyId, companies.id))
      .leftJoin(brands, eq(machines.brandId, brands.id))
      .leftJoin(models, eq(machines.modelId, models.id))
      .orderBy(desc(machines.id)),
    db
      .select()
      .from(machineMaintenanceLogs)
      .orderBy(desc(machineMaintenanceLogs.id)),
    db
      .select({ machineId: machineDocuments.machineId })
      .from(machineDocuments),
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

  const logsByMachine = maintLogs.reduce((acc, item) => {
    if (!acc[item.machineId]) acc[item.machineId] = [];
    acc[item.machineId].push(item);
    return acc;
  }, {});

  const docCounts = docs.reduce((acc, item) => {
    acc[item.machineId] = (acc[item.machineId] || 0) + 1;
    return acc;
  }, {});

  return (
    <MachineManager
      initialData={rows}
      logsByMachine={logsByMachine}
      docCounts={docCounts}
      filtersData={{
        companies: companyList,
        departments: deptList,
        sections: sectionList,
        brands: brandList,
      }}
    />
  );
}

export default function MachineInventoryPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory' },
          { label: 'Machine' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <MachineData />
      </Suspense>
    </div>
  );
}