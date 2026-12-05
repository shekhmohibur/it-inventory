'use server';

import { db } from '@/db';
import { routers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

function toNullableInt(val) {
  if (!val || val === '') return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
}

export async function createRouter(formData) {
  const sectionId = Number(formData.get('sectionId'));
  const routerTag = formData.get('routerTag')?.trim();
  const routerName = formData.get('routerName')?.trim();
  const routerMacAddress = formData.get('routerMacAddress')?.trim();
  const status = formData.get('status') || 'running';

  if (!sectionId || !routerTag || !routerName || !routerMacAddress) {
    return { error: 'Please fill in all required fields (*).' };
  }

  await db.insert(routers).values({
    sectionId,
    routerTag,
    routerName,
    routerIpAddress: formData.get('routerIpAddress')?.trim() || null,
    routingIpAddress: formData.get('routingIpAddress')?.trim() || null,
    routerMacAddress,
    routerType: formData.get('routerType')?.trim() || null,
    brandId: toNullableInt(formData.get('brandId')),
    modelId: toNullableInt(formData.get('modelId')),
    wifiName: formData.get('wifiName')?.trim() || null,
    wifiPassword: formData.get('wifiPassword')?.trim() || null,
    adminUsername: formData.get('adminUsername')?.trim() || null,
    adminPassword: formData.get('adminPassword')?.trim() || null,
    purchaseDate: formData.get('purchaseDate')?.trim() || null,
    warrantyDays: Number(formData.get('warrantyDays') || 0),
    purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
    status,
    remarks: formData.get('remarks')?.trim() || null,
  });

  revalidatePath('/inventory/router');
  return { success: true };
}

export async function updateRouter(id, formData) {
  const sectionId = Number(formData.get('sectionId'));
  const routerTag = formData.get('routerTag')?.trim();
  const routerName = formData.get('routerName')?.trim();
  const routerMacAddress = formData.get('routerMacAddress')?.trim();
  const status = formData.get('status') || 'running';

  if (!id || !sectionId || !routerTag || !routerName || !routerMacAddress) {
    return { error: 'Please fill in all required fields (*).' };
  }

  await db
    .update(routers)
    .set({
      sectionId,
      routerTag,
      routerName,
      routerIpAddress: formData.get('routerIpAddress')?.trim() || null,
      routingIpAddress: formData.get('routingIpAddress')?.trim() || null,
      routerMacAddress,
      routerType: formData.get('routerType')?.trim() || null,
      brandId: toNullableInt(formData.get('brandId')),
      modelId: toNullableInt(formData.get('modelId')),
      wifiName: formData.get('wifiName')?.trim() || null,
      wifiPassword: formData.get('wifiPassword')?.trim() || null,
      adminUsername: formData.get('adminUsername')?.trim() || null,
      adminPassword: formData.get('adminPassword')?.trim() || null,
      purchaseDate: formData.get('purchaseDate')?.trim() || null,
      warrantyDays: Number(formData.get('warrantyDays') || 0),
      purchaseInvoiceNo: formData.get('purchaseInvoiceNo')?.trim() || null,
      status,
      remarks: formData.get('remarks')?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(routers.id, Number(id)));

  revalidatePath('/inventory/router');
  return { success: true };
}

export async function deleteRouter(id) {
  await db.delete(routers).where(eq(routers.id, Number(id)));
  revalidatePath('/inventory/router');
}