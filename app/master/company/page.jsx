import { Suspense } from 'react';
import { db } from '@/db';
import { companies, departments, sections, employees } from '@/db/schema';
import { desc, eq, sql } from 'drizzle-orm';
import CompanyManager from './CompanyManager';

async function CompanyData() {
  const rows = await db
    .select({
      id: companies.id,
      name: companies.name,
      shortName: companies.shortName,
      address: companies.address,
      logoUrl: companies.logoUrl,
      departmentsCount: sql`count(distinct ${departments.id})::int`,
      sectionsCount: sql`count(distinct ${sections.id})::int`,
      employeesCount: sql`count(distinct ${employees.id})::int`,
    })
    .from(companies)
    .leftJoin(departments, eq(departments.companyId, companies.id))
    .leftJoin(sections, eq(sections.companyId, companies.id))
    .leftJoin(employees, eq(employees.companyId, companies.id))
    .groupBy(companies.id)
    .orderBy(desc(companies.id));

  return <CompanyManager initialData={rows} />;
}

export default function CompanyPage() {
  return (
    <div className="space-y-4">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <CompanyData />
      </Suspense>
    </div>
  );
}