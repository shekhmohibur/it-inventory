'use server';

import { db } from '@/db';
import { assets } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function addAsset(formData) {
  const assetTag = formData.get('assetTag');
  const name = formData.get('name');
  const category = formData.get('category');
  const serialNumber = formData.get('serialNumber');

  await db.insert(assets).values({
    assetTag,
    name,
    category,
    serialNumber,
    status: 'available',
  });

  revalidatePath('/');
}

export async function updateAssetStatus(id, newStatus, employeeId = null) {
  await db
    .update(assets)
    .set({
      status: newStatus,
      assignedTo: employeeId,
      updatedAt: new Date(),
    })
    .where(eq(assets.id, id));

  revalidatePath('/');
}

export async function deleteAsset(id) {
  await db.delete(assets).where(eq(assets.id, id));
  revalidatePath('/');
}