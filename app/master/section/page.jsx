import { Suspense } from 'react';
import { db } from '@/db';
import { companies, departments, sections, employees } from '@/db/schema';
import { asc, eq, sql } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import SectionManager from './SectionManager';

async function SectionData() {
  const [rows, companiesList, departmentsList] = await Promise.all([
    db
      .select({
        id: sections.id,
        name: sections.name,
        refSlug: sections.refSlug,
        remarks: sections.remarks,
        companyId: sections.companyId,
        departmentId: sections.departmentId,
        companyName: companies.name,
        departmentName: departments.name,
        employeesCount: sql`count(distinct ${employees.id})::int`,
      })
      .from(sections)
      .innerJoin(departments, eq(sections.departmentId, departments.id))
      .innerJoin(companies, eq(sections.companyId, companies.id))
      .leftJoin(employees, eq(employees.sectionId, sections.id))
      .groupBy(sections.id, departments.id, companies.id)
      .orderBy(asc(sections.name)),
    db
      .select({
        id: companies.id,
        name: companies.name,
        shortName: companies.shortName,
      })
      .from(companies)
      .orderBy(asc(companies.name)),
    db
      .select({
        id: departments.id,
        name: departments.name,
        companyId: departments.companyId,
      })
      .from(departments)
      .orderBy(asc(departments.name)),
  ]);

  return (
    <SectionManager
      initialData={rows}
      companiesList={companiesList}
      departmentsList={departmentsList}
    />
  );
}

export default function SectionPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Master Data' },
          { label: 'Section' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <SectionData />
      </Suspense>
    </div>
  );
}