import { Suspense } from 'react';
import { db } from '@/db';
import {
  computers,
  computerLogs,
  companies,
  departments,
  sections,
  employees,
  brands,
  models,
  generations,
  processors,
  motherboards,
  rams,
  storages,
  gpus,
  psus,
} from '@/db/schema';
import { asc, desc, eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import ComputerManager from './ComputerManager';

async function ComputerData() {
  const [
    rows,
    logs,
    companyList,
    deptList,
    sectionList,
    brandList,
  ] = await Promise.all([
    db
      .select({
        id: computers.id,
        computerTag: computers.computerTag,
        computerName: computers.computerName,
        computerType: computers.computerType,
        diskType: computers.diskType,
        biosSerialNo: computers.biosSerialNo,
        displaySize: computers.displaySize,
        ipAddress: computers.ipAddress,
        macAddress: computers.macAddress,
        anydeskId: computers.anydeskId,
        loginPassword: computers.loginPassword,
        purchaseDate: computers.purchaseDate,
        warrantyDays: computers.warrantyDays,
        purchaseInvoiceNo: computers.purchaseInvoiceNo,
        status: computers.status,
        remarks: computers.remarks,
        companyId: companies.id,
        companyName: companies.name,
        departmentId: departments.id,
        departmentName: departments.name,
        sectionId: sections.id,
        sectionName: sections.name,
        employeeCode: employees.employeeCode,
        employeeName: employees.name,
        designation: employees.designation,
        brandId: brands.id,
        brandName: brands.name,
        modelName: models.name,
        generationName: generations.name,
        processorName: processors.name,
        motherboardName: motherboards.name,
        ramName: rams.name,
        storageName: storages.name,
        gpuName: gpus.name,
        psuName: psus.name,
      })
      .from(computers)
      .innerJoin(sections, eq(computers.sectionId, sections.id))
      .innerJoin(departments, eq(sections.departmentId, departments.id))
      .innerJoin(companies, eq(sections.companyId, companies.id))
      .innerJoin(employees, eq(computers.employeeId, employees.id))
      .leftJoin(brands, eq(computers.brandId, brands.id))
      .leftJoin(models, eq(computers.modelId, models.id))
      .leftJoin(generations, eq(computers.generationId, generations.id))
      .leftJoin(processors, eq(computers.processorId, processors.id))
      .leftJoin(motherboards, eq(computers.motherboardId, motherboards.id))
      .leftJoin(rams, eq(computers.ramId, rams.id))
      .leftJoin(storages, eq(computers.storageId, storages.id))
      .leftJoin(gpus, eq(computers.gpuId, gpus.id))
      .leftJoin(psus, eq(computers.psuId, psus.id))
      .orderBy(desc(computers.id)),
    db.select().from(computerLogs).orderBy(desc(computerLogs.id)),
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

  const logsByComputer = logs.reduce((acc, log) => {
    if (!acc[log.computerId]) acc[log.computerId] = [];
    acc[log.computerId].push(log);
    return acc;
  }, {});

  return (
    <ComputerManager
      initialData={rows}
      logsByComputer={logsByComputer}
      filtersData={{
        companies: companyList,
        departments: deptList,
        sections: sectionList,
        brands: brandList,
      }}
    />
  );
}

export default function ComputerInventoryPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory' },
          { label: 'Computer Inventory' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <ComputerData />
      </Suspense>
    </div>
  );
}