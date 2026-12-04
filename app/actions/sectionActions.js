'use server';

import { db } from '@/db';
import { companies, departments, sections } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function buildSectionHierarchy(departmentId, sectionName) {
  const [deptRecord] = await db
    .select({
      deptId: departments.id,
      deptName: departments.name,
      deptRef: departments.refSlug,
      companyId: companies.id,
      companyName: companies.name,
    })
    .from(departments)
    .innerJoin(companies, eq(departments.companyId, companies.id))
    .where(eq(departments.id, Number(departmentId)));

  if (!deptRecord) return null;

  const baseSlug =
    deptRecord.deptRef ||
    `${slugify(deptRecord.companyName)}-${slugify(deptRecord.deptName)}`;

  return {
    companyId: deptRecord.companyId,
    departmentId: deptRecord.deptId,
    refSlug: `${baseSlug}-${slugify(sectionName)}`,
  };
}

export async function createSection(formData) {
  const name = formData.get('name')?.trim();
  const departmentId = Number(formData.get('departmentId'));
  const remarks = formData.get('remarks')?.trim() || null;

  if (!name || !departmentId) return;

  const hierarchy = await buildSectionHierarchy(departmentId, name);
  if (!hierarchy) return;

  await db.insert(sections).values({
    name,
    refSlug: hierarchy.refSlug,
    remarks,
    companyId: hierarchy.companyId,
    departmentId: hierarchy.departmentId,
  });

  revalidatePath('/master/section');
  revalidatePath('/master/department');
  revalidatePath('/master/company');
}

export async function updateSection(id, formData) {
  const name = formData.get('name')?.trim();
  const departmentId = Number(formData.get('departmentId'));
  const remarks = formData.get('remarks')?.trim() || null;

  if (!id || !name || !departmentId) return;

  const hierarchy = await buildSectionHierarchy(departmentId, name);
  if (!hierarchy) return;

  await db
    .update(sections)
    .set({
      name,
      refSlug: hierarchy.refSlug,
      remarks,
      companyId: hierarchy.companyId,
      departmentId: hierarchy.departmentId,
    })
    .where(eq(sections.id, Number(id)));

  revalidatePath('/master/section');
  revalidatePath('/master/department');
  revalidatePath('/master/company');
}

export async function deleteSection(id) {
  await db.delete(sections).where(eq(sections.id, Number(id)));
  revalidatePath('/master/section');
  revalidatePath('/master/department');
  revalidatePath('/master/company');
}