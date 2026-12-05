'use server';

import { db } from '@/db';
import { printerMaintenanceLogs, printerDocuments } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';

function revalidatePrinterPaths(printerId) {
  revalidatePath(`/inventory/printer/${printerId}`);
  revalidatePath('/inventory/printer');
}

export async function addPrinterMaintenance(formData) {
  const printerId = Number(formData.get('printerId'));
  const action = formData.get('action')?.trim();
  const performedBy = formData.get('performedBy')?.trim() || null;
  const remarks = formData.get('remarks')?.trim() || null;
  const logDate =
    formData.get('logDate')?.trim() || new Date().toISOString().split('T')[0];

  if (!printerId || !action) {
    return { error: 'Please specify the maintenance action.' };
  }

  await db.insert(printerMaintenanceLogs).values({
    printerId,
    action,
    performedBy,
    remarks,
    logDate,
  });

  revalidatePrinterPaths(printerId);
  return { success: true };
}

export async function deletePrinterMaintenance(logId, printerId) {
  await db
    .delete(printerMaintenanceLogs)
    .where(eq(printerMaintenanceLogs.id, Number(logId)));

  revalidatePrinterPaths(printerId);
}

export async function uploadPrinterDocument(formData) {
  const printerId = Number(formData.get('printerId'));
  const docType = formData.get('docType')?.trim() || 'Invoice';
  const title = formData.get('title')?.trim();
  const file = formData.get('file');

  if (!printerId || !title || !file || typeof file === 'string' || file.size === 0) {
    return { error: 'Please provide a document title and file.' };
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'printers');
  await mkdir(uploadDir, { recursive: true });

  const ext = path.extname(file.name) || '.pdf';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  await writeFile(path.join(uploadDir, safeName), buffer);

  await db.insert(printerDocuments).values({
    printerId,
    docType,
    title,
    fileUrl: `/uploads/printers/${safeName}`,
  });

  revalidatePrinterPaths(printerId);
  return { success: true };
}

export async function deletePrinterDocument(docId, printerId) {
  const [doc] = await db
    .select()
    .from(printerDocuments)
    .where(eq(printerDocuments.id, Number(docId)));

  if (doc?.fileUrl?.startsWith('/uploads/')) {
    try {
      await unlink(path.join(process.cwd(), 'public', doc.fileUrl));
    } catch {
      // Ignore missing file
    }
  }

  await db
    .delete(printerDocuments)
    .where(eq(printerDocuments.id, Number(docId)));

  revalidatePrinterPaths(printerId);
}