'use server';

import { db } from '@/db';
import { storages } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function createStorage(formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!name) return;

  await db.insert(storages).values({
    name,
    remarks,
  });

  revalidatePath('/hardwares/storage');
}

export async function updateStorage(id, formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!id || !name) return;

  await db
    .update(storages)
    .set({ name, remarks })
    .where(eq(storages.id, Number(id)));

  revalidatePath('/hardwares/storage');
}

export async function deleteStorage(id) {
  await db.delete(storages).where(eq(storages.id, Number(id)));
  revalidatePath('/hardwares/storage');
}