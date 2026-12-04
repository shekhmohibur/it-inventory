import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import {
  computers,
  computerLogs,
  computerDocuments,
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
import { desc, eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import { getComputerFormOptions } from '../getFormOptions';
import ComputerDetailView from './ComputerDetailView';

async function ComputerDetailContent({ id }) {
  const numericId = Number(id);
  if (Number.isNaN(numericId)) notFound();

  const [[asset], logs, documents, options] = await Promise.all([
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
        companyName: companies.name,
        departmentName: departments.name,
        sectionName: sections.name,
        employeeCode: employees.employeeCode,
        employeeName: employees.name,
        designation: employees.designation,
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
      .where(eq(computers.id, numericId)),
    db
      .select()
      .from(computerLogs)
      .where(eq(computerLogs.computerId, numericId))
      .orderBy(desc(computerLogs.id)),
    db
      .select()
      .from(computerDocuments)
      .where(eq(computerDocuments.computerId, numericId))
      .orderBy(desc(computerDocuments.id)),
    getComputerFormOptions(),
  ]);

  if (!asset) notFound();

  return (
    <>
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/computer' },
          { label: `${asset.computerTag} (${asset.computerName})` },
        ]}
      />

      <ComputerDetailView
        asset={asset}
        logs={logs}
        documents={documents}
        options={options}
      />
    </>
  );
}

export default async function ComputerDetailPage({ params }) {
  const { id } = await params;

  return (
    <div className="space-y-4">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <ComputerDetailContent id={id} />
      </Suspense>
    </div>
  );
}