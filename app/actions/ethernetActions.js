'use server';

import { db } from '@/db';
import { ethernets } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

function toNullableInt(val) {
  if (!val || val === '') return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
}

export async function createEthernet(formData) {
  const ethernetTag = formData.get('ethernetTag')?.trim();
  const ethernetName = formData.get('ethernetName')?.trim();
  const status = formData.get('status') || 'running';

  if (!ethernetTag || !ethernetName) {
    return { error: 'Please fill in Ethernet tag and Ethernet name (*).' };
  }

  await db.insert(ethernets).values({
    ethernetTag,
    ethernetName,
    sectionId: toNullableInt(formData.get('sectionId')),
    ethernetType: formData.get('ethernetType')?.trim() || null,
    brandId: toNullableInt(formData.get('brandId')),
    modelId: toNullableInt(formData.get('modelId')),
    ethernetPorts: toNullableInt(formData.get('ethernetPorts')),
    purchaseDate: formData.get('purchaseDate')?.trim() || null,
    purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
    warrantyDays: Number(formData.get('warrantyDays') || 0),
    status,
    remarks: formData.get('remarks')?.trim() || null,
  });

  revalidatePath('/inventory/ethernet');
  return { success: true };
}

export async function updateEthernet(id, formData) {
  const ethernetTag = formData.get('ethernetTag')?.trim();
  const ethernetName = formData.get('ethernetName')?.trim();
  const status = formData.get('status') || 'running';

  if (!id || !ethernetTag || !ethernetName) {
    return { error: 'Please fill in Ethernet tag and Ethernet name (*).' };
  }

  await db
    .update(ethernets)
    .set({
      ethernetTag,
      ethernetName,
      sectionId: toNullableInt(formData.get('sectionId')),
      ethernetType: formData.get('ethernetType')?.trim() || null,
      brandId: toNullableInt(formData.get('brandId')),
      modelId: toNullableInt(formData.get('modelId')),
      ethernetPorts: toNullableInt(formData.get('ethernetPorts')),
      purchaseDate: formData.get('purchaseDate')?.trim() || null,
      purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
      warrantyDays: Number(formData.get('warrantyDays') || 0),
      status,
      remarks: formData.get('remarks')?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(ethernets.id, Number(id)));

  revalidatePath('/inventory/ethernet');
  return { success: true };
}

export async function deleteEthernet(id) {
  await db.delete(ethernets).where(eq(ethernets.id, Number(id)));
  revalidatePath('/inventory/ethernet');
}