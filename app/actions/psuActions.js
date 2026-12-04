'use server';

import { db } from '@/db';
import { psus } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function createPsu(formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!name) return;

  await db.insert(psus).values({
    name,
    remarks,
  });

  revalidatePath('/hardwares/psu');
}

export async function updatePsu(id, formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!id || !name) return;

  await db
    .update(psus)
    .set({ name, remarks })
    .where(eq(psus.id, Number(id)));

  revalidatePath('/hardwares/psu');
}

export async function deletePsu(id) {
  await db.delete(psus).where(eq(psus.id, Number(id)));
  revalidatePath('/hardwares/psu');
}