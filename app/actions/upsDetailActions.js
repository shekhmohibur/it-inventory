'use server';

import { db } from '@/db';
import {
  upsMaintenanceLogs,
  upsDocuments,
  upsAuditHistory,
} from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';

function revalidateUpsPaths(upsId) {
  revalidatePath(`/inventory/ups/${upsId}`);
  revalidatePath('/inventory/ups');
}

export async function addUpsMaintenance(formData) {
  const upsId = Number(formData.get('upsId'));
  const action = formData.get('action')?.trim();
  const performedBy = formData.get('performedBy')?.trim() || 'IT Team';
  const nextDueDate = formData.get('nextDueDate')?.trim() || null;
  const remarks = formData.get('remarks')?.trim() || null;
  const logDate =
    formData.get('logDate')?.trim() || new Date().toISOString().split('T')[0];

  if (!upsId || !action) {
    return { error: 'Please specify the maintenance action.' };
  }

  await db.insert(upsMaintenanceLogs).values({
    upsId,
    action,
    performedBy,
    nextDueDate,
    remarks,
    logDate,
  });

  await db.insert(upsAuditHistory).values({
    upsId,
    title: 'Maintenance Logged',
    actor: performedBy,
    statusBadge: action,
  });

  revalidateUpsPaths(upsId);
  return { success: true };
}

export async function uploadUpsDocument(formData) {
  const upsId = Number(formData.get('upsId'));
  const docType = formData.get('docType')?.trim() || 'Invoice';
  const title = formData.get('title')?.trim();
  const uploadedBy = formData.get('uploadedBy')?.trim() || 'System';
  const file = formData.get('file');

  if (!upsId || !title || !file || typeof file === 'string' || file.size === 0) {
    return { error: 'Please provide a document title and file.' };
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'ups');
  await mkdir(uploadDir, { recursive: true });

  const ext = path.extname(file.name) || '.pdf';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  await writeFile(path.join(uploadDir, safeName), buffer);

  await db.insert(upsDocuments).values({
    upsId,
    docType,
    title,
    uploadedBy,
    fileUrl: `/uploads/ups/${safeName}`,
  });

  await db.insert(upsAuditHistory).values({
    upsId,
    title: 'Document Uploaded',
    actor: uploadedBy,
    statusBadge: docType,
  });

  revalidateUpsPaths(upsId);
  return { success: true };
}

export async function deleteUpsDocument(docId, upsId) {
  const [doc] = await db
    .select()
    .from(upsDocuments)
    .where(eq(upsDocuments.id, Number(docId)));

  if (doc?.fileUrl?.startsWith('/uploads/')) {
    try {
      await unlink(path.join(process.cwd(), 'public', doc.fileUrl));
    } catch {
      // Ignore missing file
    }
  }

  await db.delete(upsDocuments).where(eq(upsDocuments.id, Number(docId)));
  revalidateUpsPaths(upsId);
}