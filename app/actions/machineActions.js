'use server';

import { db } from '@/db';
import { machines, machineAuditHistory } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

function toNullableInt(val) {
  if (!val || val === '') return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
}

export async function createMachine(formData) {
  const machineTag = formData.get('machineTag')?.trim();
  const machineName = formData.get('machineName')?.trim();
  const status = formData.get('status') || 'running';

  if (!machineTag || !machineName) {
    return { error: 'Please fill in Punch machine tag and Punch machine name (*).' };
  }

  const sectionId = toNullableInt(formData.get('sectionId'));
  const ipAddress = formData.get('ipAddress')?.trim() || null;

  const [inserted] = await db
    .insert(machines)
    .values({
      machineTag,
      machineName,
      sectionId,
      location: formData.get('location')?.trim() || null,
      gender: formData.get('gender')?.trim() || 'Any Use',
      machineType: formData.get('machineType')?.trim() || 'Attendance',
      brandId: toNullableInt(formData.get('brandId')),
      modelId: toNullableInt(formData.get('modelId')),
      serialNumber: formData.get('serialNumber')?.trim() || null,
      ipAddress,
      purchaseDate: formData.get('purchaseDate')?.trim() || null,
      purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
      warrantyDays: Number(formData.get('warrantyDays') || 0),
      status,
      remarks: formData.get('remarks')?.trim() || null,
    })
    .returning({ id: machines.id });

  if (inserted?.id) {
    await db.insert(machineAuditHistory).values({
      machineId: inserted.id,
      action: 'CREATED',
      actor: 'System',
      snapshot: `Status: ${status} | IP: ${ipAddress || 'N/A'} | Section ID: ${sectionId ?? 'N/A'}`,
    });
  }

  revalidatePath('/inventory/machine');
  return { success: true };
}

export async function updateMachine(id, formData) {
  const numericId = Number(id);
  const machineTag = formData.get('machineTag')?.trim();
  const machineName = formData.get('machineName')?.trim();
  const status = formData.get('status') || 'running';

  if (!numericId || !machineTag || !machineName) {
    return { error: 'Please fill in Punch machine tag and Punch machine name (*).' };
  }

  const sectionId = toNullableInt(formData.get('sectionId'));
  const ipAddress = formData.get('ipAddress')?.trim() || null;

  await db
    .update(machines)
    .set({
      machineTag,
      machineName,
      sectionId,
      location: formData.get('location')?.trim() || null,
      gender: formData.get('gender')?.trim() || 'Any Use',
      machineType: formData.get('machineType')?.trim() || 'Attendance',
      brandId: toNullableInt(formData.get('brandId')),
      modelId: toNullableInt(formData.get('modelId')),
      serialNumber: formData.get('serialNumber')?.trim() || null,
      ipAddress,
      purchaseDate: formData.get('purchaseDate')?.trim() || null,
      purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
      warrantyDays: Number(formData.get('warrantyDays') || 0),
      status,
      remarks: formData.get('remarks')?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(machines.id, numericId));

  await db.insert(machineAuditHistory).values({
    machineId: numericId,
    action: 'UPDATED',
    actor: 'System',
    snapshot: `Status: ${status} | IP: ${ipAddress || 'N/A'} | Section ID: ${sectionId ?? 'N/A'}`,
  });

  revalidatePath('/inventory/machine');
  revalidatePath(`/inventory/machine/${numericId}`);
  return { success: true };
}

export async function deleteMachine(id) {
  await db.delete(machines).where(eq(machines.id, Number(id)));
  revalidatePath('/inventory/machine');
}