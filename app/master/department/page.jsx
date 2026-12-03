import { Suspense } from 'react';
import { db } from '@/db';
import { companies, departments, sections, employees } from '@/db/schema';
import { asc, eq, sql } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import DepartmentManager from './DepartmentManager';

async function DepartmentData() {
  const [rows, companiesList] = await Promise.all([
    db
      .select({
        id: departments.id,
        name: departments.name,
        refSlug: departments.refSlug,
        companyId: departments.companyId,
        companyName: companies.name,
        companyLogo: companies.logoUrl,
        sectionsCount: sql`count(distinct ${sections.id})::int`,
        employeesCount: sql`count(distinct ${employees.id})::int`,
      })
      .from(departments)
      .innerJoin(companies, eq(departments.companyId, companies.id))
      .leftJoin(sections, eq(sections.departmentId, departments.id))
      .leftJoin(employees, eq(employees.departmentId, departments.id))
      .groupBy(departments.id, companies.id)
      .orderBy(asc(departments.name)),
    db
      .select({
        id: companies.id,
        name: companies.name,
        shortName: companies.shortName,
      })
      .from(companies)
      .orderBy(asc(companies.name)),
  ]);

  return <DepartmentManager initialData={rows} companiesList={companiesList} />;
}

export default function DepartmentPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Master Data' },
          { label: 'Department' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <DepartmentData />
      </Suspense>
    </div>
  );
}