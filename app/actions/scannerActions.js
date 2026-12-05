'use server';

import { db } from '@/db';
import { scanners } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

function toNullableInt(val) {
  if (!val || val === '') return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
}

export async function createScanner(formData) {
  const scannerTag = formData.get('scannerTag')?.trim();
  const scannerName = formData.get('scannerName')?.trim();
  const status = formData.get('status') || 'running';

  if (!scannerTag || !scannerName) {
    return { error: 'Please fill in Scanner Asset Tag and Scanner Name (*).' };
  }

  await db.insert(scanners).values({
    scannerTag,
    scannerName,
    sectionId: toNullableInt(formData.get('sectionId')),
    scannerType: formData.get('scannerType')?.trim() || null,
    brandId: toNullableInt(formData.get('brandId')),
    modelId: toNullableInt(formData.get('modelId')),
    purchaseDate: formData.get('purchaseDate')?.trim() || null,
    purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
    warrantyDays: Number(formData.get('warrantyDays') || 0),
    status,
    remarks: formData.get('remarks')?.trim() || null,
  });

  revalidatePath('/inventory/scanner');
  return { success: true };
}

export async function updateScanner(id, formData) {
  const scannerTag = formData.get('scannerTag')?.trim();
  const scannerName = formData.get('scannerName')?.trim();
  const status = formData.get('status') || 'running';

  if (!id || !scannerTag || !scannerName) {
    return { error: 'Please fill in Scanner Asset Tag and Scanner Name (*).' };
  }

  await db
    .update(scanners)
    .set({
      scannerTag,
      scannerName,
      sectionId: toNullableInt(formData.get('sectionId')),
      scannerType: formData.get('scannerType')?.trim() || null,
      brandId: toNullableInt(formData.get('brandId')),
      modelId: toNullableInt(formData.get('modelId')),
      purchaseDate: formData.get('purchaseDate')?.trim() || null,
      purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
      warrantyDays: Number(formData.get('warrantyDays') || 0),
      status,
      remarks: formData.get('remarks')?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(scanners.id, Number(id)));

  revalidatePath('/inventory/scanner');
  return { success: true };
}

export async function deleteScanner(id) {
  await db.delete(scanners).where(eq(scanners.id, Number(id)));
  revalidatePath('/inventory/scanner');
}