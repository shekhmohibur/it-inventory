import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import {
  printers,
  printerMaintenanceLogs,
  printerDocuments,
  companies,
  departments,
  sections,
  brands,
  models,
} from '@/db/schema';
import { desc, eq } from 'drizzle-orm';
import PrinterDetailView from './PrinterDetailView';

async function PrinterDetailContent({ id }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const [[printerAsset], maintenanceLogs, documents] = await Promise.all([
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
        createdAt: printers.createdAt,
        companyName: companies.name,
        departmentName: departments.name,
        sectionName: sections.name,
        brandName: brands.name,
        modelName: models.name,
      })
      .from(printers)
      .leftJoin(sections, eq(printers.sectionId, sections.id))
      .leftJoin(departments, eq(sections.departmentId, departments.id))
      .leftJoin(companies, eq(sections.companyId, companies.id))
      .leftJoin(brands, eq(printers.brandId, brands.id))
      .leftJoin(models, eq(printers.modelId, models.id))
      .where(eq(printers.id, numericId)),
    db
      .select()
      .from(printerMaintenanceLogs)
      .where(eq(printerMaintenanceLogs.printerId, numericId))
      .orderBy(desc(printerMaintenanceLogs.id)),
    db
      .select()
      .from(printerDocuments)
      .where(eq(printerDocuments.printerId, numericId))
      .orderBy(desc(printerDocuments.id)),
  ]);

  if (!printerAsset) notFound();

  return (
    <PrinterDetailView
      printerAsset={printerAsset}
      maintenanceLogs={maintenanceLogs}
      documents={documents}
    />
  );
}

export default async function PrinterDetailPage({ params }) {
  const { id } = await params;

  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
      <PrinterDetailContent id={id} />
    </Suspense>
  );
}