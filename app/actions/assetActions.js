'use server';

import { db } from '@/db';
import { assets, employees } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function addAsset(formData) {
  await db.insert(assets).values({
    assetTag: formData.get('assetTag'),
    name: formData.get('name'),
    category: formData.get('category'),
    serialNumber: formData.get('serialNumber'),
    status: 'available',
  });

  revalidatePath('/');
  revalidatePath('/assets');
}

export async function assignAsset(assetId, employeeId) {
  await db
    .update(assets)
    .set({
      assignedTo: employeeId ? Number(employeeId) : null,
      status: employeeId ? 'assigned' : 'available',
      updatedAt: new Date(),
    })
    .where(eq(assets.id, assetId));

  revalidatePath('/');
  revalidatePath('/assets');
}

export async function deleteAsset(id) {
  await db.delete(assets).where(eq(assets.id, id));
  revalidatePath('/');
  revalidatePath('/assets');
}

export async function addEmployee(formData) {
  await db.insert(employees).values({
    name: formData.get('name'),
    email: formData.get('email'),
    department: formData.get('department'),
  });

  revalidatePath('/employees');
  revalidatePath('/assets');
}