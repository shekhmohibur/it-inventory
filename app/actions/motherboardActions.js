'use server';

import { db } from '@/db';
import { motherboards } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function createMotherboard(formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!name) return;

  await db.insert(motherboards).values({
    name,
    remarks,
  });

  revalidatePath('/hardwares/motherboard');
}

export async function updateMotherboard(id, formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!id || !name) return;

  await db
    .update(motherboards)
    .set({ name, remarks })
    .where(eq(motherboards.id, Number(id)));

  revalidatePath('/hardwares/motherboard');
}

export async function deleteMotherboard(id) {
  await db.delete(motherboards).where(eq(motherboards.id, Number(id)));
  revalidatePath('/hardwares/motherboard');
}