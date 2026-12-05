import { pgTable, serial, text, timestamp, integer, pgEnum } from 'drizzle-orm/pg-core';

export const statusEnum = pgEnum('status', [
  'available',
  'assigned',
  'maintenance',
  'retired',
  'scrapped',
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

// Routers Inventory Table
export const routers = pgTable('routers', {
  id: serial('id').primaryKey(),
  // 1. Identity & Placement
  sectionId: integer('section_id')
    .notNull()
    .references(() => sections.id, { onDelete: 'restrict' }),
  routerTag: text('router_tag').notNull().unique(),
  routerName: text('router_name').notNull(),

  // 2. Network & Hardware Specs
  routerIpAddress: text('router_ip_address'),
  routingIpAddress: text('routing_ip_address'),
  routerMacAddress: text('router_mac_address').notNull(),
  routerType: text('router_type').default('Wireless Router'),
  brandId: integer('brand_id').references(() => brands.id, {
    onDelete: 'set null',
  }),
  modelId: integer('model_id').references(() => models.id, {
    onDelete: 'set null',
  }),

  // 3. Credentials
  wifiName: text('wifi_name'),
  wifiPassword: text('wifi_password'),
  adminUsername: text('admin_username'),
  adminPassword: text('admin_password'),

  // 4. Lifecycle & Procurement
  purchaseDate: text('purchase_date'),
  warrantyDays: integer('warranty_days').default(0).notNull(),
  purchaseInvoiceNo: text('purchase_invoice_no'),
  status: computerStatusEnum('status').default('running').notNull(),
  remarks: text('remarks'),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Router Maintenance History Table
export const routerMaintenanceLogs = pgTable('router_maintenance_logs', {
  id: serial('id').primaryKey(),
  routerId: integer('router_id')
    .notNull()
    .references(() => routers.id, { onDelete: 'cascade' }),
  action: text('action').notNull(), // e.g., 'Firmware Upgrade', 'Configuration Reset', 'Hardware Repair'
  performedBy: text('performed_by'),
  remarks: text('remarks'),
  logDate: text('log_date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Router Provenance Documents Table
export const routerDocuments = pgTable('router_documents', {
  id: serial('id').primaryKey(),
  routerId: integer('router_id')
    .notNull()
    .references(() => routers.id, { onDelete: 'cascade' }),
  docType: text('doc_type').default('Invoice').notNull(), // 'Invoice' | 'Warranty' | 'Network Diagram' | 'Config Backup' | 'General'
  title: text('title').notNull(),
  fileUrl: text('file_url').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Printers Inventory Table
export const printers = pgTable('printers', {
  id: serial('id').primaryKey(),
  // 1. Identity & Placement
  sectionId: integer('section_id').references(() => sections.id, {
    onDelete: 'set null',
  }),
  printerTag: text('printer_tag').notNull().unique(),
  printerName: text('printer_name').notNull(),

  // 2. Network & Hardware Specs
  printerIpAddress: text('printer_ip_address'),
  printerType: text('printer_type'),
  brandId: integer('brand_id').references(() => brands.id, {
    onDelete: 'set null',
  }),
  modelId: integer('model_id').references(() => models.id, {
    onDelete: 'set null',
  }),
  tonerModel: text('toner_model'),

  // 3. Lifecycle & Procurement
  purchaseDate: text('purchase_date'),
  warrantyDays: integer('warranty_days').default(0).notNull(),
  purchaseInvoiceNo: text('purchase_invoice_no'),
  status: computerStatusEnum('status').default('running').notNull(),
  remarks: text('remarks'),

  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Printer Maintenance History Table
export const printerMaintenanceLogs = pgTable('printer_maintenance_logs', {
  id: serial('id').primaryKey(),
  printerId: integer('printer_id')
    .notNull()
    .references(() => printers.id, { onDelete: 'cascade' }),
  action: text('action').notNull(),
  performedBy: text('performed_by'),
  remarks: text('remarks'),
  logDate: text('log_date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Printer Provenance Documents Table
export const printerDocuments = pgTable('printer_documents', {
  id: serial('id').primaryKey(),
  printerId: integer('printer_id')
    .notNull()
    .references(() => printers.id, { onDelete: 'cascade' }),
  docType: text('doc_type').default('Invoice').notNull(),
  title: text('title').notNull(),
  fileUrl: text('file_url').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Scanners Inventory Table
export const scanners = pgTable('scanners', {
  id: serial('id').primaryKey(),
  scannerTag: text('scanner_tag').notNull().unique(),
  scannerName: text('scanner_name').notNull(),
  sectionId: integer('section_id').references(() => sections.id, {
    onDelete: 'set null',
  }),
  scannerType: text('scanner_type'),
  brandId: integer('brand_id').references(() => brands.id, {
    onDelete: 'set null',
  }),
  modelId: integer('model_id').references(() => models.id, {
    onDelete: 'set null',
  }),
  purchaseDate: text('purchase_date'),
  purchaseInvoiceNo: text('purchase_invoice_no'),
  warrantyDays: integer('warranty_days').default(0).notNull(),
  status: computerStatusEnum('status').default('running').notNull(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Ethernets (Network Switches) Inventory Table
export const ethernets = pgTable('ethernets', {
  id: serial('id').primaryKey(),
  ethernetTag: text('ethernet_tag').notNull().unique(),
  ethernetName: text('ethernet_name').notNull(),
  sectionId: integer('section_id').references(() => sections.id, {
    onDelete: 'set null',
  }),
  ethernetType: text('ethernet_type'),
  brandId: integer('brand_id').references(() => brands.id, {
    onDelete: 'set null',
  }),
  modelId: integer('model_id').references(() => models.id, {
    onDelete: 'set null',
  }),
  ethernetPorts: integer('ethernet_ports'),
  purchaseDate: text('purchase_date'),
  purchaseInvoiceNo: text('purchase_invoice_no'),
  warrantyDays: integer('warranty_days').default(0).notNull(),
  status: computerStatusEnum('status').default('running').notNull(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Machines (Punch / Attendance Machines) Inventory Table
export const machines = pgTable('machines', {
  id: serial('id').primaryKey(),
  machineTag: text('machine_tag').notNull().unique(),
  machineName: text('machine_name').notNull(),
  sectionId: integer('section_id').references(() => sections.id, {
    onDelete: 'set null',
  }),
  location: text('location'),
  gender: text('gender').default('Any Use'), // 'Any Use' | 'Male Use' | 'Female Use'
  machineType: text('machine_type').default('Attendance'),
  brandId: integer('brand_id').references(() => brands.id, {
    onDelete: 'set null',
  }),
  modelId: integer('model_id').references(() => models.id, {
    onDelete: 'set null',
  }),
  serialNumber: text('serial_number'),
  ipAddress: text('ip_address'),
  purchaseDate: text('purchase_date'),
  purchaseInvoiceNo: text('purchase_invoice_no'),
  warrantyDays: integer('warranty_days').default(0).notNull(),
  status: computerStatusEnum('status').default('running').notNull(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Machine Maintenance & Upkeep Logs
export const machineMaintenanceLogs = pgTable('machine_maintenance_logs', {
  id: serial('id').primaryKey(),
  machineId: integer('machine_id')
    .notNull()
    .references(() => machines.id, { onDelete: 'cascade' }),
  actionType: text('action_type').notNull(), // e.g., 'Network/IP Reconfiguration', 'Biometric Sensor Clean', 'Firmware Update'
  performedBy: text('performed_by'),
  remarks: text('remarks'),
  loggedBy: text('logged_by').default('System'),
  logDate: text('log_date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Machine Compliance Evidence Documents
export const machineDocuments = pgTable('machine_documents', {
  id: serial('id').primaryKey(),
  machineId: integer('machine_id')
    .notNull()
    .references(() => machines.id, { onDelete: 'cascade' }),
  docType: text('doc_type').default('Invoice').notNull(),
  title: text('title').notNull(),
  fileUrl: text('file_url').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Immutable Audit History
export const machineAuditHistory = pgTable('machine_audit_history', {
  id: serial('id').primaryKey(),
  machineId: integer('machine_id')
    .notNull()
    .references(() => machines.id, { onDelete: 'cascade' }),
  action: text('action').notNull(), // 'CREATED' | 'UPDATED' | 'MAINTENANCE' | 'DOC_UPLOADED'
  actor: text('actor').default('System').notNull(),
  snapshot: text('snapshot').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// UPS Inventory Table
export const upsUnits = pgTable('ups_units', {
  id: serial('id').primaryKey(),
  sectionId: integer('section_id').references(() => sections.id, {
    onDelete: 'set null',
  }),
  upsTag: text('ups_tag').notNull().unique(),
  upsName: text('ups_name').notNull(),
  computerId: integer('computer_id').references(() => computers.id, {
    onDelete: 'set null',
  }),
  upsType: text('ups_type').default('Offline'),
  brandId: integer('brand_id').references(() => brands.id, {
    onDelete: 'set null',
  }),
  modelId: integer('model_id').references(() => models.id, {
    onDelete: 'set null',
  }),
  upsCapacity: text('ups_capacity'),
  purchaseDate: text('purchase_date'),
  purchaseInvoiceNo: text('purchase_invoice_no'),
  warrantyDays: integer('warranty_days').default(0).notNull(),
  status: computerStatusEnum('status').default('running').notNull(),
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// UPS Maintenance & Lifecycle Log
export const upsMaintenanceLogs = pgTable('ups_maintenance_logs', {
  id: serial('id').primaryKey(),
  upsId: integer('ups_id')
    .notNull()
    .references(() => upsUnits.id, { onDelete: 'cascade' }),
  action: text('action').notNull(), // e.g., 'Battery Replacement', 'Load Test', 'AVR Repair'
  performedBy: text('performed_by'),
  nextDueDate: text('next_due_date'),
  remarks: text('remarks'),
  logDate: text('log_date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// UPS Document Evidence (Provenance)
export const upsDocuments = pgTable('ups_documents', {
  id: serial('id').primaryKey(),
  upsId: integer('ups_id')
    .notNull()
    .references(() => upsUnits.id, { onDelete: 'cascade' }),
  docType: text('doc_type').default('Invoice').notNull(),
  title: text('title').notNull(),
  uploadedBy: text('uploaded_by').default('System').notNull(),
  fileUrl: text('file_url').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// UPS System Audit Trail
export const upsAuditHistory = pgTable('ups_audit_history', {
  id: serial('id').primaryKey(),
  upsId: integer('ups_id')
    .notNull()
    .references(() => upsUnits.id, { onDelete: 'cascade' }),
  title: text('title').notNull(), // 'Asset Created' | 'Asset Updated' | 'Maintenance Logged' | 'Document Uploaded'
  actor: text('actor').default('System').notNull(),
  statusBadge: text('status_badge'),
  createdAt: timestamp('created_at').defaultNow(),
});