'use server';

import { db } from '@/db';
import { printers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

function toNullableInt(val) {
  if (!val || val === '') return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
}

export async function createPrinter(formData) {
  const printerTag = formData.get('printerTag')?.trim();
  const printerName = formData.get('printerName')?.trim();
  const status = formData.get('status') || 'running';

  if (!printerTag || !printerName) {
    return { error: 'Please fill in all required fields (*).' };
  }

  await db.insert(printers).values({
    sectionId: toNullableInt(formData.get('sectionId')),
    printerTag,
    printerName,
    printerIpAddress: formData.get('printerIpAddress')?.trim() || null,
    printerType: formData.get('printerType')?.trim() || null,
    brandId: toNullableInt(formData.get('brandId')),
    modelId: toNullableInt(formData.get('modelId')),
    tonerModel: formData.get('tonerModel')?.trim() || null,
    purchaseDate: formData.get('purchaseDate')?.trim() || null,
    warrantyDays: Number(formData.get('warrantyDays') || 0),
    purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
    status,
    remarks: formData.get('remarks')?.trim() || null,
  });

  revalidatePath('/inventory/printer');
  return { success: true };
}

export async function updatePrinter(id, formData) {
  const printerTag = formData.get('printerTag')?.trim();
  const printerName = formData.get('printerName')?.trim();
  const status = formData.get('status') || 'running';

  if (!id || !printerTag || !printerName) {
    return { error: 'Please fill in all required fields (*).' };
  }

  await db
    .update(printers)
    .set({
      sectionId: toNullableInt(formData.get('sectionId')),
      printerTag,
      printerName,
      printerIpAddress: formData.get('printerIpAddress')?.trim() || null,
      printerType: formData.get('printerType')?.trim() || null,
      brandId: toNullableInt(formData.get('brandId')),
      modelId: toNullableInt(formData.get('modelId')),
      tonerModel: formData.get('tonerModel')?.trim() || null,
      purchaseDate: formData.get('purchaseDate')?.trim() || null,
      warrantyDays: Number(formData.get('warrantyDays') || 0),
      purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
      status,
      remarks: formData.get('remarks')?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(printers.id, Number(id)));

  revalidatePath('/inventory/printer');
  revalidatePath(`/inventory/printer/${id}`);
  return { success: true };
}

export async function deletePrinter(id) {
  await db.delete(printers).where(eq(printers.id, Number(id)));
  revalidatePath('/inventory/printer');
}