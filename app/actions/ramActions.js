'use server';

import { db } from '@/db';
import { rams } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function createRam(formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!name) return;

  await db.insert(rams).values({
    name,
    remarks,
  });

  revalidatePath('/hardwares/ram');
}

export async function updateRam(id, formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!id || !name) return;

  await db
    .update(rams)
    .set({ name, remarks })
    .where(eq(rams.id, Number(id)));

  revalidatePath('/hardwares/ram');
}

export async function deleteRam(id) {
  await db.delete(rams).where(eq(rams.id, Number(id)));
  revalidatePath('/hardwares/ram');
}