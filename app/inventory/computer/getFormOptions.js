import { db } from '@/db';
import {
  companies,
  departments,
  sections,
  employees,
  brands,
  models,
  generations,
  processors,
  motherboards,
  rams,
  storages,
  gpus,
  psus,
} from '@/db/schema';
import { asc, eq } from 'drizzle-orm';

export async function getComputerFormOptions() {
  const [
    sectionRows,
    employeeRows,
    brandRows,
    modelRows,
    genRows,
    procRows,
    mbRows,
    ramRows,
    storageRows,
    gpuRows,
    psuRows,
  ] = await Promise.all([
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
        id: employees.id,
        employeeCode: employees.employeeCode,
        name: employees.name,
        sectionId: employees.sectionId,
      })
      .from(employees)
      .orderBy(asc(employees.employeeCode)),
    db.select().from(brands).orderBy(asc(brands.name)),
    db.select().from(models).orderBy(asc(models.name)),
    db.select().from(generations).orderBy(asc(generations.name)),
    db.select().from(processors).orderBy(asc(processors.name)),
    db.select().from(motherboards).orderBy(asc(motherboards.name)),
    db.select().from(rams).orderBy(asc(rams.name)),
    db.select().from(storages).orderBy(asc(storages.name)),
    db.select().from(gpus).orderBy(asc(gpus.name)),
    db.select().from(psus).orderBy(asc(psus.name)),
  ]);

  return {
    sections: sectionRows,
    employees: employeeRows,
    brands: brandRows,
    models: modelRows,
    generations: genRows,
    processors: procRows,
    motherboards: mbRows,
    rams: ramRows,
    storages: storageRows,
    gpus: gpuRows,
    psus: psuRows,
  };
}