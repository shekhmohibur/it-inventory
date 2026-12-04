'use server';

import { db } from '@/db';
import {
  computers,
  computerLogs,
  computerDocuments,
  sections,
  employees,
  generations,
  processors,
  motherboards,
  rams,
  storages,
  gpus,
  psus,
} from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';

function revalidateComputerPaths(computerId) {
  revalidatePath(`/inventory/computer/${computerId}`);
  revalidatePath('/inventory/computer');
}

export async function logComputerEvent(formData) {
  const computerId = Number(formData.get('computerId'));
  const tabKey = formData.get('tabKey')?.trim();
  const logDate =
    formData.get('logDate')?.trim() || new Date().toISOString().split('T')[0];
  const authorizedBy = formData.get('authorizedBy')?.trim() || null;
  const reason = formData.get('reason')?.trim() || '';

  if (!computerId || !tabKey) return { error: 'Invalid request.' };

  const [current] = await db
    .select()
    .from(computers)
    .where(eq(computers.id, computerId));

  if (!current) return { error: 'Computer record not found.' };

  let category = 'Update';
  let previousValue = formData.get('previousValue')?.trim() || 'N/A';
  let newValue = formData.get('newValue')?.trim() || '';
  const updatePayload = { updatedAt: new Date() };

  if (tabKey === 'section') {
    const newSectionId = Number(formData.get('newSectionId'));
    if (!newSectionId) return { error: 'Please select a target section.' };
    const [sec] = await db
      .select({ name: sections.name })
      .from(sections)
      .where(eq(sections.id, newSectionId));
    category = 'Section Transfer';
    newValue = sec?.name || `Section #${newSectionId}`;
    updatePayload.sectionId = newSectionId;
  } else if (tabKey === 'employee') {
    const newEmployeeId = Number(formData.get('newEmployeeId'));
    if (!newEmployeeId) return { error: 'Please select an employee.' };
    const [emp] = await db
      .select({ name: employees.name, employeeCode: employees.employeeCode })
      .from(employees)
      .where(eq(employees.id, newEmployeeId));
    category = 'Employee Handover';
    newValue = emp ? `${emp.employeeCode} - ${emp.name}` : `Employee #${newEmployeeId}`;
    updatePayload.employeeId = newEmployeeId;
  } else if (tabKey === 'generation') {
    const idVal = Number(formData.get('targetId'));
    if (!idVal) return { error: 'Please select a generation.' };
    const [item] = await db.select().from(generations).where(eq(generations.id, idVal));
    category = 'Generation Change';
    newValue = item?.name || '';
    updatePayload.generationId = idVal;
  } else if (tabKey === 'bios') {
    const serial = formData.get('textValue')?.trim();
    if (!serial) return { error: 'Please enter the new BIOS / Serial No.' };
    category = 'BIOS / Serial';
    newValue = serial;
    updatePayload.biosSerialNo = serial;
  } else if (tabKey === 'cpu') {
    const idVal = Number(formData.get('targetId'));
    if (!idVal) return { error: 'Please select a processor.' };
    const [item] = await db.select().from(processors).where(eq(processors.id, idVal));
    category = 'CPU Upgrade';
    newValue = item?.name || '';
    updatePayload.processorId = idVal;
  } else if (tabKey === 'motherboard') {
    const idVal = Number(formData.get('targetId'));
    if (!idVal) return { error: 'Please select a motherboard.' };
    const [item] = await db.select().from(motherboards).where(eq(motherboards.id, idVal));
    category = 'Motherboard Swap';
    newValue = item?.name || '';
    updatePayload.motherboardId = idVal;
  } else if (tabKey === 'memory') {
    const idVal = Number(formData.get('targetId'));
    if (!idVal) return { error: 'Please select a RAM module.' };
    const [item] = await db.select().from(rams).where(eq(rams.id, idVal));
    category = 'RAM Upgrade';
    newValue = item?.name || '';
    updatePayload.ramId = idVal;
  } else if (tabKey === 'storage') {
    const idVal = Number(formData.get('targetId'));
    if (!idVal) return { error: 'Please select a storage drive.' };
    const [item] = await db.select().from(storages).where(eq(storages.id, idVal));
    category = 'Storage';
    newValue = item?.name || '';
    updatePayload.storageId = idVal;
  } else if (tabKey === 'gpu') {
    const idVal = Number(formData.get('targetId'));
    if (!idVal) return { error: 'Please select a GPU.' };
    const [item] = await db.select().from(gpus).where(eq(gpus.id, idVal));
    category = 'GPU Change';
    newValue = item?.name || '';
    updatePayload.gpuId = idVal;
  } else if (tabKey === 'power') {
    const idVal = Number(formData.get('targetId'));
    if (!idVal) return { error: 'Please select a PSU.' };
    const [item] = await db.select().from(psus).where(eq(psus.id, idVal));
    category = 'Power Supply';
    newValue = item?.name || '';
    updatePayload.psuId = idVal;
  } else if (tabKey === 'password') {
    const pwd = formData.get('textValue')?.trim();
    if (!pwd) return { error: 'Please enter the new login password.' };
    category = 'Security';
    newValue = pwd;
    updatePayload.loginPassword = pwd;
  } else if (tabKey === 'remarks') {
    const note = formData.get('reason')?.trim();
    if (!note) return { error: 'Please enter a remark.' };
    category = 'Remark';
    newValue = note;
    updatePayload.remarks = note;
  }

  const description = reason
    ? `${previousValue} -> ${newValue} (${reason})`
    : `${previousValue} -> ${newValue}`;

  await db
    .update(computers)
    .set(updatePayload)
    .where(eq(computers.id, computerId));

  await db.insert(computerLogs).values({
    computerId,
    tabKey,
    category,
    previousValue,
    newValue,
    description,
    authorizedBy,
    logDate,
  });

  revalidateComputerPaths(computerId);
  return { success: true };
}

export async function uploadComputerDocument(formData) {
  const computerId = Number(formData.get('computerId'));
  const title = formData.get('title')?.trim();
  const docType = formData.get('docType')?.trim() || 'General';
  const uploadedBy = formData.get('uploadedBy')?.trim() || null;
  const file = formData.get('file');

  if (!computerId || !title || !file || typeof file === 'string' || file.size === 0) {
    return { error: 'Please provide a document title and file.' };
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'documents');
  await mkdir(uploadDir, { recursive: true });

  const ext = path.extname(file.name) || '.pdf';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  await writeFile(path.join(uploadDir, safeName), buffer);

  await db.insert(computerDocuments).values({
    computerId,
    title,
    docType,
    fileUrl: `/uploads/documents/${safeName}`,
    uploadedBy,
  });

  revalidateComputerPaths(computerId);
  return { success: true };
}

export async function deleteComputerDocument(docId, computerId) {
  const [doc] = await db
    .select()
    .from(computerDocuments)
    .where(eq(computerDocuments.id, Number(docId)));

  if (doc?.fileUrl?.startsWith('/uploads/')) {
    try {
      await unlink(path.join(process.cwd(), 'public', doc.fileUrl));
    } catch {
      // Ignore missing file
    }
  }

  await db
    .delete(computerDocuments)
    .where(eq(computerDocuments.id, Number(docId)));

  revalidateComputerPaths(computerId);
}