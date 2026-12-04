'use server';

import { db } from '@/db';
import { models } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function createModel(formData) {
  const category = formData.get('category')?.trim();
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!category || !name) return;

  await db.insert(models).values({
    category,
    name,
    remarks,
  });

  revalidatePath('/hardwares/model');
}

export async function updateModel(id, formData) {
  const category = formData.get('category')?.trim();
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!id || !category || !name) return;

  await db
    .update(models)
    .set({ category, name, remarks })
    .where(eq(models.id, Number(id)));

  revalidatePath('/hardwares/model');
}

export async function deleteModel(id) {
  await db.delete(models).where(eq(models.id, Number(id)));
  revalidatePath('/hardwares/model');
}