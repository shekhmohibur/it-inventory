import { pgTable, serial, text, timestamp, integer, pgEnum } from 'drizzle-orm/pg-core';

export const statusEnum = pgEnum('status', [
  'available',
  'assigned',
  'maintenance',
  'retired',
]);

export const employeeStatusEnum = pgEnum('employee_status', [
  'active',
  'inactive',
  'on_leave',
  'resigned',
]);

// Companies table
export const companies = pgTable('companies', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  address: text('address'),
  logoUrl: text('logo_url'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Departments table
export const departments = pgTable('departments', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  refSlug: text('ref_slug').notNull(),
  companyId: integer('company_id')
    .notNull()
    .references(() => companies.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow(),
});

// Sections table
export const sections = pgTable('sections', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  refSlug: text('ref_slug').notNull(),
  remarks: text('remarks'),
  companyId: integer('company_id')
    .notNull()
    .references(() => companies.id, { onDelete: 'cascade' }),
  departmentId: integer('department_id')
    .notNull()
    .references(() => departments.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow(),
});

// Employees table
export const employees = pgTable('employees', {
  id: serial('id').primaryKey(),
  employeeCode: text('employee_code').notNull().unique(),
  name: text('name').notNull(),
  companyId: integer('company_id')
    .notNull()
    .references(() => companies.id, { onDelete: 'cascade' }),
  departmentId: integer('department_id').references(() => departments.id, {
    onDelete: 'set null',
  }),
  sectionId: integer('section_id').references(() => sections.id, {
    onDelete: 'set null',
  }),
  designation: text('designation').notNull(),
  contactNumber: text('contact_number').notNull(),
  personalEmail: text('personal_email'),
  officeEmail: text('office_email'),
  joiningDate: text('joining_date').notNull(),
  status: employeeStatusEnum('status').default('active').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// IT Assets table
export const assets = pgTable('assets', {
  id: serial('id').primaryKey(),
  assetTag: text('asset_tag').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  serialNumber: text('serial_number').notNull().unique(),
  status: statusEnum('status').default('available').notNull(),
  assignedTo: integer('assigned_to').references(() => employees.id, {
    onDelete: 'set null',
  }),
  purchaseDate: timestamp('purchase_date'),
  notes: text('notes'),
  updatedAt: timestamp('updated_at').defaultNow(),
});