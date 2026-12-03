'use server';

import { db } from '@/db';
import { companies } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';

async function saveLogoFile(file) {
  if (!file || typeof file === 'string' || file.size === 0) return null;

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'companies');
  await mkdir(uploadDir, { recursive: true });

  const ext = path.extname(file.name) || '.png';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const filePath = path.join(uploadDir, safeName);

  await writeFile(filePath, buffer);
  return `/uploads/companies/${safeName}`;
}

async function deleteLogoFile(logoUrl) {
  if (!logoUrl || !logoUrl.startsWith('/uploads/')) return;
  try {
    const fullPath = path.join(process.cwd(), 'public', logoUrl);
    await unlink(fullPath);
  } catch {
    // Ignore if file already missing
  }
}

export async function createCompany(formData) {
  const name = formData.get('name')?.trim();
  const shortName = formData.get('shortName')?.trim();
  const address = formData.get('address')?.trim() || null;
  const logoFile = formData.get('logo');

  if (!name || !shortName) return;

  const logoUrl = await saveLogoFile(logoFile);

  await db.insert(companies).values({
    name,
    shortName,
    address,
    logoUrl,
  });

  revalidatePath('/master/company');
}

export async function updateCompany(id, formData) {
  const name = formData.get('name')?.trim();
  const shortName = formData.get('shortName')?.trim();
  const address = formData.get('address')?.trim() || null;
  const logoFile = formData.get('logo');
  const removeLogo = formData.get('removeLogo') === 'true';

  if (!id || !name || !shortName) return;

  const [existing] = await db
    .select({ logoUrl: companies.logoUrl })
    .from(companies)
    .where(eq(companies.id, Number(id)));

  let logoUrl = existing?.logoUrl || null;

  if (logoFile && typeof logoFile !== 'string' && logoFile.size > 0) {
    await deleteLogoFile(logoUrl);
    logoUrl = await saveLogoFile(logoFile);
  } else if (removeLogo) {
    await deleteLogoFile(logoUrl);
    logoUrl = null;
  }

  await db
    .update(companies)
    .set({ name, shortName, address, logoUrl })
    .where(eq(companies.id, Number(id)));

  revalidatePath('/master/company');
}

export async function deleteCompany(id) {
  const [existing] = await db
    .select({ logoUrl: companies.logoUrl })
    .from(companies)
    .where(eq(companies.id, Number(id)));

  if (existing?.logoUrl) {
    await deleteLogoFile(existing.logoUrl);
  }

  await db.delete(companies).where(eq(companies.id, Number(id)));
  revalidatePath('/master/company');
}