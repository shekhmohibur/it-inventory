import { Suspense } from 'react';
import { db } from '@/db';
import { companies, departments, sections, employees } from '@/db/schema';
import { asc, desc, eq } from 'drizzle-orm';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import EmployeeManager from './EmployeeManager';

async function EmployeeData() {
  const [rows, companiesList, departmentsList, sectionsList] = await Promise.all([
    db
      .select({
        id: employees.id,
        employeeCode: employees.employeeCode,
        name: employees.name,
        companyId: employees.companyId,
        departmentId: employees.departmentId,
        sectionId: employees.sectionId,
        designation: employees.designation,
        contactNumber: employees.contactNumber,
        personalEmail: employees.personalEmail,
        officeEmail: employees.officeEmail,
        joiningDate: employees.joiningDate,
        status: employees.status,
        companyName: companies.name,
        departmentName: departments.name,
        sectionName: sections.name,
      })
      .from(employees)
      .innerJoin(companies, eq(employees.companyId, companies.id))
      .leftJoin(departments, eq(employees.departmentId, departments.id))
      .leftJoin(sections, eq(employees.sectionId, sections.id))
      .orderBy(desc(employees.id)),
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
    db
      .select({
        id: sections.id,
        name: sections.name,
        companyId: sections.companyId,
        departmentId: sections.departmentId,
      })
      .from(sections)
      .orderBy(asc(sections.name)),
  ]);

  return (
    <EmployeeManager
      initialData={rows}
      companiesList={companiesList}
      departmentsList={departmentsList}
      sectionsList={sectionsList}
    />
  );
}

export default function EmployeePage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Master Data' },
          { label: 'Employee' },
        ]}
      />

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
        <EmployeeData />
      </Suspense>
    </div>
  );
}