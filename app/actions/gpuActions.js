'use server';

import { db } from '@/db';
import { gpus } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function createGpu(formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!name) return;

  await db.insert(gpus).values({
    name,
    remarks,
  });

  revalidatePath('/hardwares/gpu');
}

export async function updateGpu(id, formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!id || !name) return;

  await db
    .update(gpus)
    .set({ name, remarks })
    .where(eq(gpus.id, Number(id)));

  revalidatePath('/hardwares/gpu');
}

export async function deleteGpu(id) {
  await db.delete(gpus).where(eq(gpus.id, Number(id)));
  revalidatePath('/hardwares/gpu');
}