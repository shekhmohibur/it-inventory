'use server';

import { db } from '@/db';
import { generations } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function createGeneration(formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!name) return;

  await db.insert(generations).values({
    name,
    remarks,
  });

  revalidatePath('/hardwares/generation');
}

export async function updateGeneration(id, formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!id || !name) return;

  await db
    .update(generations)
    .set({ name, remarks })
    .where(eq(generations.id, Number(id)));

  revalidatePath('/hardwares/generation');
}

export async function deleteGeneration(id) {
  await db.delete(generations).where(eq(generations.id, Number(id)));
  revalidatePath('/hardwares/generation');
}