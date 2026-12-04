'use server';

import { db } from '@/db';
import { employees } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

function revalidateEmployeeViews() {
  revalidatePath('/master/employee');
  revalidatePath('/master/section');
  revalidatePath('/master/department');
  revalidatePath('/master/company');
}

export async function createEmployee(formData) {
  const employeeCode = formData.get('employeeCode')?.trim();
  const name = formData.get('name')?.trim();
  const companyId = Number(formData.get('companyId'));
  const departmentId = formData.get('departmentId')
    ? Number(formData.get('departmentId'))
    : null;
  const sectionId = formData.get('sectionId')
    ? Number(formData.get('sectionId'))
    : null;
  const designation = formData.get('designation')?.trim();
  const contactNumber = formData.get('contactNumber')?.trim();
  const personalEmail = formData.get('personalEmail')?.trim() || null;
  const officeEmail = formData.get('officeEmail')?.trim() || null;
  const joiningDate = formData.get('joiningDate')?.trim();
  const status = formData.get('status') || 'active';

  if (
    !employeeCode ||
    !name ||
    !companyId ||
    !designation ||
    !contactNumber ||
    !joiningDate
  ) {
    return;
  }

  await db.insert(employees).values({
    employeeCode,
    name,
    companyId,
    departmentId,
    sectionId,
    designation,
    contactNumber,
    personalEmail,
    officeEmail,
    joiningDate,
    status,
  });

  revalidateEmployeeViews();
}

export async function updateEmployee(id, formData) {
  const employeeCode = formData.get('employeeCode')?.trim();
  const name = formData.get('name')?.trim();
  const companyId = Number(formData.get('companyId'));
  const departmentId = formData.get('departmentId')
    ? Number(formData.get('departmentId'))
    : null;
  const sectionId = formData.get('sectionId')
    ? Number(formData.get('sectionId'))
    : null;
  const designation = formData.get('designation')?.trim();
  const contactNumber = formData.get('contactNumber')?.trim();
  const personalEmail = formData.get('personalEmail')?.trim() || null;
  const officeEmail = formData.get('officeEmail')?.trim() || null;
  const joiningDate = formData.get('joiningDate')?.trim();
  const status = formData.get('status') || 'active';

  if (
    !id ||
    !employeeCode ||
    !name ||
    !companyId ||
    !designation ||
    !contactNumber ||
    !joiningDate
  ) {
    return;
  }

  await db
    .update(employees)
    .set({
      employeeCode,
      name,
      companyId,
      departmentId,
      sectionId,
      designation,
      contactNumber,
      personalEmail,
      officeEmail,
      joiningDate,
      status,
    })
    .where(eq(employees.id, Number(id)));

  revalidateEmployeeViews();
}

export async function deleteEmployee(id) {
  await db.delete(employees).where(eq(employees.id, Number(id)));
  revalidateEmployeeViews();
}