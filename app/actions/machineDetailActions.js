'use server';

import { db } from '@/db';
import {
  machines,
  machineMaintenanceLogs,
  machineDocuments,
  machineAuditHistory,
} from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';

function revalidateMachinePaths(machineId) {
  revalidatePath(`/inventory/machine/${machineId}`);
  revalidatePath('/inventory/machine');
}

export async function addMachineMaintenance(formData) {
  const machineId = Number(formData.get('machineId'));
  const actionType = formData.get('actionType')?.trim();
  const performedBy = formData.get('performedBy')?.trim() || 'IT Team';
  const remarks = formData.get('remarks')?.trim() || '';
  const newIpAddress = formData.get('newIpAddress')?.trim() || null;
  const logDate =
    formData.get('logDate')?.trim() || new Date().toISOString().split('T')[0];

  if (!machineId || !actionType) {
    return { error: 'Please select or enter an action type.' };
  }

  let finalRemarks = remarks;

  // If IP reconfiguration is provided, also update the live machine IP and format the log remarks
  if (newIpAddress) {
    const [current] = await db
      .select({ ipAddress: machines.ipAddress })
      .from(machines)
      .where(eq(machines.id, machineId));

    const oldIp = current?.ipAddress || 'Unassigned';
    await db
      .update(machines)
      .set({ ipAddress: newIpAddress, updatedAt: new Date() })
      .where(eq(machines.id, machineId));

    finalRemarks =
      remarks || `Change IP Address ${oldIp} To ${newIpAddress}`;
  }

  await db.insert(machineMaintenanceLogs).values({
    machineId,
    actionType,
    performedBy,
    remarks: finalRemarks || null,
    loggedBy: 'System',
    logDate,
  });

  await db.insert(machineAuditHistory).values({
    machineId,
    action: 'MAINTENANCE',
    actor: performedBy,
    snapshot: `${actionType}${finalRemarks ? ` — ${finalRemarks}` : ''}`,
  });

  revalidateMachinePaths(machineId);
  return { success: true };
}

export async function uploadMachineDocument(formData) {
  const machineId = Number(formData.get('machineId'));
  const docType = formData.get('docType')?.trim() || 'Invoice';
  const title = formData.get('title')?.trim();
  const file = formData.get('file');

  if (!machineId || !title || !file || typeof file === 'string' || file.size === 0) {
    return { error: 'Please provide a document title and file.' };
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'machines');
  await mkdir(uploadDir, { recursive: true });

  const ext = path.extname(file.name) || '.pdf';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  await writeFile(path.join(uploadDir, safeName), buffer);

  await db.insert(machineDocuments).values({
    machineId,
    docType,
    title,
    fileUrl: `/uploads/machines/${safeName}`,
  });

  await db.insert(machineAuditHistory).values({
    machineId,
    action: 'DOC_UPLOADED',
    actor: 'System',
    snapshot: `Uploaded [${docType}] ${title}`,
  });

  revalidateMachinePaths(machineId);
  return { success: true };
}

export async function deleteMachineDocument(docId, machineId) {
  const [doc] = await db
    .select()
    .from(machineDocuments)
    .where(eq(machineDocuments.id, Number(docId)));

  if (doc?.fileUrl?.startsWith('/uploads/')) {
    try {
      await unlink(path.join(process.cwd(), 'public', doc.fileUrl));
    } catch {
      // Ignore missing file
    }
  }

  await db
    .delete(machineDocuments)
    .where(eq(machineDocuments.id, Number(docId)));

  revalidateMachinePaths(machineId);
}