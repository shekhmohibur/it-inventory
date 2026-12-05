import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import {
  machines,
  machineMaintenanceLogs,
  machineDocuments,
  machineAuditHistory,
  companies,
  departments,
  sections,
  brands,
  models,
} from '@/db/schema';
import { desc, eq } from 'drizzle-orm';
import MachineDetailView from './MachineDetailView';

async function MachineDetailContent({ id }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const [[machine], maintenanceLogs, documents, auditHistory] =
    await Promise.all([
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
          companyName: companies.name,
          departmentName: departments.name,
          sectionName: sections.name,
          brandName: brands.name,
          modelName: models.name,
        })
        .from(machines)
        .leftJoin(sections, eq(machines.sectionId, sections.id))
        .leftJoin(departments, eq(sections.departmentId, departments.id))
        .leftJoin(companies, eq(sections.companyId, companies.id))
        .leftJoin(brands, eq(machines.brandId, brands.id))
        .leftJoin(models, eq(machines.modelId, models.id))
        .where(eq(machines.id, numericId)),
      db
        .select()
        .from(machineMaintenanceLogs)
        .where(eq(machineMaintenanceLogs.machineId, numericId))
        .orderBy(desc(machineMaintenanceLogs.id)),
      db
        .select()
        .from(machineDocuments)
        .where(eq(machineDocuments.machineId, numericId))
        .orderBy(desc(machineDocuments.id)),
      db
        .select()
        .from(machineAuditHistory)
        .where(eq(machineAuditHistory.machineId, numericId))
        .orderBy(desc(machineAuditHistory.id)),
    ]);

  if (!machine) notFound();

  return (
    <MachineDetailView
      machine={machine}
      maintenanceLogs={maintenanceLogs}
      documents={documents}
      auditHistory={auditHistory}
    />
  );
}

export default async function MachineDetailPage({ params }) {
  const { id } = await params;

  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
      <MachineDetailContent id={id} />
    </Suspense>
  );
}