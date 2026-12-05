'use server';

import { db } from '@/db';
import { routerMaintenanceLogs, routerDocuments } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';

function revalidateRouterPaths(routerId) {
  revalidatePath(`/inventory/router/${routerId}`);
  revalidatePath('/inventory/router');
}

export async function addRouterMaintenance(formData) {
  const routerId = Number(formData.get('routerId'));
  const action = formData.get('action')?.trim();
  const performedBy = formData.get('performedBy')?.trim() || null;
  const remarks = formData.get('remarks')?.trim() || null;
  const logDate =
    formData.get('logDate')?.trim() || new Date().toISOString().split('T')[0];

  if (!routerId || !action) {
    return { error: 'Please specify the maintenance action.' };
  }

  await db.insert(routerMaintenanceLogs).values({
    routerId,
    action,
    performedBy,
    remarks,
    logDate,
  });

  revalidateRouterPaths(routerId);
  return { success: true };
}

export async function deleteRouterMaintenance(logId, routerId) {
  await db
    .delete(routerMaintenanceLogs)
    .where(eq(routerMaintenanceLogs.id, Number(logId)));

  revalidateRouterPaths(routerId);
}

export async function uploadRouterDocument(formData) {
  const routerId = Number(formData.get('routerId'));
  const docType = formData.get('docType')?.trim() || 'General';
  const title = formData.get('title')?.trim();
  const file = formData.get('file');

  if (!routerId || !title || !file || typeof file === 'string' || file.size === 0) {
    return { error: 'Please provide a document title and file.' };
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'routers');
  await mkdir(uploadDir, { recursive: true });

  const ext = path.extname(file.name) || '.pdf';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  await writeFile(path.join(uploadDir, safeName), buffer);

  await db.insert(routerDocuments).values({
    routerId,
    docType,
    title,
    fileUrl: `/uploads/routers/${safeName}`,
  });

  revalidateRouterPaths(routerId);
  return { success: true };
}

export async function deleteRouterDocument(docId, routerId) {
  const [doc] = await db
    .select()
    .from(routerDocuments)
    .where(eq(routerDocuments.id, Number(docId)));

  if (doc?.fileUrl?.startsWith('/uploads/')) {
    try {
      await unlink(path.join(process.cwd(), 'public', doc.fileUrl));
    } catch {
      // Ignore if file already removed
    }
  }

  await db
    .delete(routerDocuments)
    .where(eq(routerDocuments.id, Number(docId)));

  revalidateRouterPaths(routerId);
}