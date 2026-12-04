'use server';

import { db } from '@/db';
import { processors } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function createProcessor(formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!name) return;

  await db.insert(processors).values({
    name,
    remarks,
  });

  revalidatePath('/hardwares/processor');
}

export async function updateProcessor(id, formData) {
  const name = formData.get('name')?.trim();
  const remarks = formData.get('remarks')?.trim() || null;

  if (!id || !name) return;

  await db
    .update(processors)
    .set({ name, remarks })
    .where(eq(processors.id, Number(id)));

  revalidatePath('/hardwares/processor');
}

export async function deleteProcessor(id) {
  await db.delete(processors).where(eq(processors.id, Number(id)));
  revalidatePath('/hardwares/processor');
}