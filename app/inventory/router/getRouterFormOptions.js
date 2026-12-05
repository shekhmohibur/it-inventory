import { db } from '@/db';
import {
  companies,
  departments,
  sections,
  brands,
  models,
} from '@/db/schema';
import { asc, eq } from 'drizzle-orm';

export async function getRouterFormOptions() {
  const [sectionRows, brandRows, modelRows] = await Promise.all([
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
    db.select().from(brands).orderBy(asc(brands.name)),
    db.select().from(models).orderBy(asc(models.name)),
  ]);

  return {
    sections: sectionRows,
    brands: brandRows,
    models: modelRows,
  };
}