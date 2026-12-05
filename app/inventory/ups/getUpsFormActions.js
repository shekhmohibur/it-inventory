import { db } from '@/db';
import {
  companies,
  departments,
  sections,
  computers,
  employees,
  brands,
  models,
} from '@/db/schema';
import { asc, eq } from 'drizzle-orm';

export async function getUpsFormOptions() {
  const [sectionRows, computerRows, brandRows, modelRows] = await Promise.all([
    db
      .select({
        id: sections.id,
        name: sections.name,
        departmentName: departments.name,
        companyShort: companies.shortName,
      })
      .from(sections)
      .innerJoin(departments, eq(sections.departmentId, departments.id))
      .innerJoin(companies, eq(sections.companyId, companies.id))
      .orderBy(asc(companies.shortName), asc(sections.name)),
    db
      .select({
        id: computers.id,
        computerTag: computers.computerTag,
        computerName: computers.computerName,
        employeeName: employees.name,
      })
      .from(computers)
      .innerJoin(employees, eq(computers.employeeId, employees.id))
      .orderBy(asc(computers.computerTag)),
    db.select().from(brands).orderBy(asc(brands.name)),
    db.select().from(models).orderBy(asc(models.name)),
  ]);

  return {
    sections: sectionRows,
    computers: computerRows,
    brands: brandRows,
    models: modelRows,
  };
}