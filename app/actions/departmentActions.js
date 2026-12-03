'use server';

import { db } from '@/db';
import { companies, departments } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function generateDepartmentRef(companyId, departmentName) {
  const [company] = await db
    .select({ name: companies.name })
    .from(companies)
    .where(eq(companies.id, Number(companyId)));

  const companySlug = company ? slugify(company.name) : 'company';
  const deptSlug = slugify(departmentName);
  return `${companySlug}-${deptSlug}`;
}

export async function createDepartment(formData) {
  const name = formData.get('name')?.trim();
  const companyId = Number(formData.get('companyId'));

  if (!name || !companyId) return;

  const refSlug = await generateDepartmentRef(companyId, name);

  await db.insert(departments).values({
    name,
    refSlug,
    companyId,
  });

  revalidatePath('/master/department');
  revalidatePath('/master/company');
}

export async function updateDepartment(id, formData) {
  const name = formData.get('name')?.trim();
  const companyId = Number(formData.get('companyId'));

  if (!id || !name || !companyId) return;

  const refSlug = await generateDepartmentRef(companyId, name);

  await db
    .update(departments)
    .set({ name, refSlug, companyId })
    .where(eq(departments.id, Number(id)));

  revalidatePath('/master/department');
  revalidatePath('/master/company');
}

export async function deleteDepartment(id) {
  await db.delete(departments).where(eq(departments.id, Number(id)));
  revalidatePath('/master/department');
  revalidatePath('/master/company');
}