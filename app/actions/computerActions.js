'use server';

import { db } from '@/db';
import { computers, computerLogs } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

function toNullableInt(val) {
  if (!val || val === '') return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
}

export async function createComputer(formData) {
  const sectionId = Number(formData.get('sectionId'));
  const employeeId = Number(formData.get('employeeId'));
  const computerTag = formData.get('computerTag')?.trim();
  const computerName = formData.get('computerName')?.trim();

  if (!sectionId || !employeeId || !computerTag || !computerName) {
    return { error: 'Please fill in all required Identity & Placement fields.' };
  }

  const remarks = formData.get('remarks')?.trim() || null;

  const [inserted] = await db
    .insert(computers)
    .values({
      sectionId,
      employeeId,
      computerTag,
      computerName,
      computerType: formData.get('computerType') || 'Desktop',
      brandId: toNullableInt(formData.get('brandId')),
      modelId: toNullableInt(formData.get('modelId')),
      diskType: formData.get('diskType')?.trim() || null,
      generationId: toNullableInt(formData.get('generationId')),
      biosSerialNo: formData.get('biosSerialNo')?.trim() || null,
      processorId: toNullableInt(formData.get('processorId')),
      motherboardId: toNullableInt(formData.get('motherboardId')),
      ramId: toNullableInt(formData.get('ramId')),
      storageId: toNullableInt(formData.get('storageId')),
      gpuId: toNullableInt(formData.get('gpuId')),
      psuId: toNullableInt(formData.get('psuId')),
      displaySize: formData.get('displaySize')?.trim() || null,
      ipAddress: formData.get('ipAddress')?.trim() || null,
      macAddress: formData.get('macAddress')?.trim() || null,
      anydeskId: formData.get('anydeskId')?.trim() || null,
      loginPassword: formData.get('loginPassword')?.trim() || null,
      purchaseDate: formData.get('purchaseDate')?.trim() || null,
      warrantyDays: toNullableInt(formData.get('warrantyDays')),
      purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
      status: formData.get('status') || 'running',
      remarks,
    })
    .returning({ id: computers.id });

  if (remarks && inserted?.id) {
    const today = new Date().toISOString().split('T')[0];
    await db.insert(computerLogs).values({
      computerId: inserted.id,
      category: 'Remark',
      description: remarks,
      logDate: today,
    });
  }

  revalidatePath('/inventory/computer');
  return { success: true };
}

export async function updateComputer(id, formData) {
  const sectionId = Number(formData.get('sectionId'));
  const employeeId = Number(formData.get('employeeId'));
  const computerTag = formData.get('computerTag')?.trim();
  const computerName = formData.get('computerName')?.trim();

  if (!id || !sectionId || !employeeId || !computerTag || !computerName) {
    return { error: 'Please fill in all required fields.' };
  }

  await db
    .update(computers)
    .set({
      sectionId,
      employeeId,
      computerTag,
      computerName,
      computerType: formData.get('computerType') || 'Desktop',
      brandId: toNullableInt(formData.get('brandId')),
      modelId: toNullableInt(formData.get('modelId')),
      diskType: formData.get('diskType')?.trim() || null,
      generationId: toNullableInt(formData.get('generationId')),
      biosSerialNo: formData.get('biosSerialNo')?.trim() || null,
      processorId: toNullableInt(formData.get('processorId')),
      motherboardId: toNullableInt(formData.get('motherboardId')),
      ramId: toNullableInt(formData.get('ramId')),
      storageId: toNullableInt(formData.get('storageId')),
      gpuId: toNullableInt(formData.get('gpuId')),
      psuId: toNullableInt(formData.get('psuId')),
      displaySize: formData.get('displaySize')?.trim() || null,
      ipAddress: formData.get('ipAddress')?.trim() || null,
      macAddress: formData.get('macAddress')?.trim() || null,
      anydeskId: formData.get('anydeskId')?.trim() || null,
      loginPassword: formData.get('loginPassword')?.trim() || null,
      purchaseDate: formData.get('purchaseDate')?.trim() || null,
      warrantyDays: toNullableInt(formData.get('warrantyDays')),
      purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
      status: formData.get('status') || 'running',
      remarks: formData.get('remarks')?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(computers.id, Number(id)));

  revalidatePath('/inventory/computer');
  return { success: true };
}

export async function deleteComputer(id) {
  await db.delete(computers).where(eq(computers.id, Number(id)));
  revalidatePath('/inventory/computer');
}

export async function addComputerLog(formData) {
  const computerId = Number(formData.get('computerId'));
  const category = formData.get('category')?.trim();
  const description = formData.get('description')?.trim();
  const logDate =
    formData.get('logDate')?.trim() || new Date().toISOString().split('T')[0];

  if (!computerId || !category || !description) return;

  await db.insert(computerLogs).values({
    computerId,
    category,
    description,
    logDate,
  });

  revalidatePath('/inventory/computer');
}