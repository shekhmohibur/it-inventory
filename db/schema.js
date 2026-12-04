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

// Computer Status Enum
export const computerStatusEnum = pgEnum('computer_status', [
  'running',
  'in_repair',
  'standby',
  'damaged',
  'retired',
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

// Brands table
export const brands = pgTable('brands', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Models table
export const models = pgTable('models', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Generations table
export const generations = pgTable('generations', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Processors table
export const processors = pgTable('processors', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Motherboards table
export const motherboards = pgTable('motherboards', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
});

// RAMs table
export const rams = pgTable('rams', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Storages table
export const storages = pgTable('storages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
});

// GPUs table
export const gpus = pgTable('gpus', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
});

// PSUs table
export const psus = pgTable('psus', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
});


// IT Assets table
export const assets = pgTable('assets', {
  id: serial('id').primaryKey(),
  assetTag: text('asset_tag').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  brandId: integer('brand_id').references(() => brands.id, {
    onDelete: 'set null',
  }),
  modelId: integer('model_id').references(() => models.id, {
    onDelete: 'set null',
  }),
  generationId: integer('generation_id').references(() => generations.id, {
    onDelete: 'set null',
  }),
  processorId: integer('processor_id').references(() => processors.id, {
      onDelete: 'set null',
    }),
  motherboardId: integer('motherboard_id').references(() => motherboards.id, {
    onDelete: 'set null',
  }),
  ramId: integer('ram_id').references(() => rams.id, {
    onDelete: 'set null',
  }),
  storageId: integer('storage_id').references(() => storages.id, {
      onDelete: 'set null',
    }),
  gpuId: integer('gpu_id').references(() => gpus.id, {
    onDelete: 'set null',
  }),
  psuId: integer('psu_id').references(() => psus.id, {
    onDelete: 'set null',
  }),
  serialNumber: text('serial_number').notNull().unique(),
  status: statusEnum('status').default('available').notNull(),
  assignedTo: integer('assigned_to').references(() => employees.id, {
    onDelete: 'set null',
  }),
  purchaseDate: timestamp('purchase_date'),
  notes: text('notes'),
  updatedAt: timestamp('updated_at').defaultNow(),
});


// Computers Inventory Table
export const computers = pgTable('computers', {
  id: serial('id').primaryKey(),
  // 1. Identity & Placement
  sectionId: integer('section_id')
    .notNull()
    .references(() => sections.id, { onDelete: 'restrict' }),
  employeeId: integer('employee_id')
    .notNull()
    .references(() => employees.id, { onDelete: 'restrict' }),
  computerTag: text('computer_tag').notNull().unique(),
  computerName: text('computer_name').notNull(),

  // 2. Hardware Specifications
  computerType: text('computer_type').default('Desktop'),
  brandId: integer('brand_id').references(() => brands.id, {
    onDelete: 'set null',
  }),
  modelId: integer('model_id').references(() => models.id, {
    onDelete: 'set null',
  }),
  diskType: text('disk_type'),
  generationId: integer('generation_id').references(() => generations.id, {
    onDelete: 'set null',
  }),
  biosSerialNo: text('bios_serial_no'),
  processorId: integer('processor_id').references(() => processors.id, {
    onDelete: 'set null',
  }),
  motherboardId: integer('motherboard_id').references(() => motherboards.id, {
    onDelete: 'set null',
  }),
  ramId: integer('ram_id').references(() => rams.id, {
    onDelete: 'set null',
  }),
  storageId: integer('storage_id').references(() => storages.id, {
    onDelete: 'set null',
  }),
  gpuId: integer('gpu_id').references(() => gpus.id, {
    onDelete: 'set null',
  }),
  psuId: integer('psu_id').references(() => psus.id, {
    onDelete: 'set null',
  }),
  displaySize: text('display_size'),

  // 3. Network & Access
  ipAddress: text('ip_address'),
  macAddress: text('mac_address'),
  anydeskId: text('anydesk_id'),
  loginPassword: text('login_password'),

  // 4. Lifecycle & Procurement
  purchaseDate: text('purchase_date'),
  warrantyDays: integer('warranty_days'),
  purchaseInvoiceNo: text('purchase_invoice_no'),
  status: computerStatusEnum('status').default('running').notNull(),
  remarks: text('remarks'),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Computer Lifecycle / Hardware Change Logs (replace existing computerLogs definition)
export const computerLogs = pgTable('computer_logs', {
  id: serial('id').primaryKey(),
  computerId: integer('computer_id')
    .notNull()
    .references(() => computers.id, { onDelete: 'cascade' }),
  tabKey: text('tab_key').notNull(), // 'section' | 'employee' | 'generation' | 'bios' | 'cpu' | 'motherboard' | 'memory' | 'storage' | 'gpu' | 'power' | 'password' | 'remarks'
  category: text('category').notNull(),
  previousValue: text('previous_value'),
  newValue: text('new_value'),
  description: text('description').notNull(),
  authorizedBy: text('authorized_by'),
  logDate: text('log_date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Computer Compliance Documents Table
export const computerDocuments = pgTable('computer_documents', {
  id: serial('id').primaryKey(),
  computerId: integer('computer_id')
    .notNull()
    .references(() => computers.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  docType: text('doc_type').default('General').notNull(), // 'Invoice' | 'Sign-off' | 'Clearance' | 'Warranty' | 'General'
  fileUrl: text('file_url').notNull(),
  uploadedBy: text('uploaded_by'),
  createdAt: timestamp('created_at').defaultNow(),
});