// Update computerStatusEnum to include 'scrapped'
export const computerStatusEnum = pgEnum('computer_status', [
  'running',
  'standby',
  'in_repair',
  'damaged',
  'retired',
  'scrapped',
]);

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