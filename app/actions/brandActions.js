'use server';

import { db } from '@/db';
import { brands } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function createBrand(formData) {
  const category = formData.get('category')?.trim();
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!category || !name) return;

  await db.insert(brands).values({
    category,
    name,
    remarks,
  });

  revalidatePath('/hardwares/brand');
}

export async function updateBrand(id, formData) {
  const category = formData.get('category')?.trim();
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!id || !category || !name) return;

  await db
    .update(brands)
    .set({ category, name, remarks })
    .where(eq(brands.id, Number(id)));

  revalidatePath('/hardwares/brand');
}

export async function deleteBrand(id) {
  await db.delete(brands).where(eq(brands.id, Number(id)));
  revalidatePath('/hardwares/brand');
}