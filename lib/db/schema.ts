import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  decimal,
  jsonb,
  serial,
  index,
} from 'drizzle-orm/pg-core'

// Better Auth Tables
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified'),
  image: text('image'),
  createdAt: timestamp('createdAt'),
  updatedAt: timestamp('updatedAt'),
})

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expiresAt').notNull(),
    token: text('token').notNull().unique(),
    createdAt: timestamp('createdAt'),
    updatedAt: timestamp('updatedAt'),
    ipAddress: text('ipAddress'),
    userAgent: text('userAgent'),
    userId: text('userId').notNull().references(() => user.id, {
      onDelete: 'cascade',
    }),
  },
  (table) => ({
    userIdIndex: index('session_user_id_index').on(table.userId),
  })
)

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('accountId').notNull(),
    providerId: text('providerId').notNull(),
    userId: text('userId').notNull().references(() => user.id, {
      onDelete: 'cascade',
    }),
    accessToken: text('accessToken'),
    refreshToken: text('refreshToken'),
    idToken: text('idToken'),
    expiresAt: timestamp('expiresAt'),
    password: text('password'),
    createdAt: timestamp('createdAt'),
    updatedAt: timestamp('updatedAt'),
  },
  (table) => ({
    userIdIndex: index('account_user_id_index').on(table.userId),
  })
)

export const verification = pgTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expiresAt').notNull(),
    createdAt: timestamp('createdAt'),
    updatedAt: timestamp('updatedAt'),
  },
  (table) => ({
    identifierIndex: index('verification_identifier_index').on(
      table.identifier
    ),
  })
)

// GraphicPro App Tables

export const businesses = pgTable(
  'businesses',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone'),
    website: text('website'),
    description: text('description'),
    logoUrl: text('logoUrl'),
    businessType: text('businessType').notNull(), // printing, graphic-design, etc
    country: text('country'),
    state: text('state'),
    city: text('city'),
    postalCode: text('postalCode'),
    street: text('street'),
    userId: text('userId').notNull().references(() => user.id, {
      onDelete: 'cascade',
    }),
    subscriptionPlan: text('subscriptionPlan').notNull().default('starter'), // starter, professional, enterprise
    subscriptionStatus: text('subscriptionStatus').notNull().default('active'),
    maxOrders: integer('maxOrders').default(-1), // -1 = unlimited
    maxCustomers: integer('maxCustomers').default(-1),
    autoApproveOrders: boolean('autoApproveOrders').default(false),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => ({
    userIdIndex: index('businesses_user_id_index').on(table.userId),
  })
)

export const businessMembers = pgTable(
  'business_members',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    userId: text('userId').notNull().references(() => user.id, {
      onDelete: 'cascade',
    }),
    role: text('role').notNull(), // owner, admin, editor, viewer
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('business_members_business_id_index').on(
      table.businessId
    ),
    userIdIndex: index('business_members_user_id_index').on(table.userId),
  })
)

export const products = pgTable(
  'products',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    name: text('name').notNull(),
    description: text('description'),
    category: text('category').notNull(), // poster, flyer, banner, business-card, etc
    basePrice: decimal('basePrice', { precision: 10, scale: 2 }).notNull(),
    currency: text('currency').notNull().default('USD'),
    imageUrl: text('imageUrl'),
    specifications: jsonb('specifications'), // size, materials, etc
    active: boolean('active').default(true),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('products_business_id_index').on(table.businessId),
  })
)

export const customers = pgTable(
  'customers',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone'),
    company: text('company'),
    country: text('country'),
    state: text('state'),
    city: text('city'),
    postalCode: text('postalCode'),
    street: text('street'),
    notes: text('notes'),
    totalOrders: integer('totalOrders').default(0),
    totalSpent: decimal('totalSpent', { precision: 12, scale: 2 }).default('0'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('customers_business_id_index').on(table.businessId),
    emailIndex: index('customers_email_index').on(table.email),
  })
)

export const orders = pgTable(
  'orders',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    customerId: text('customerId').notNull().references(() => customers.id, {
      onDelete: 'cascade',
    }),
    orderNumber: text('orderNumber').notNull(),
    status: text('status').notNull(), // pending, approved, production, ready, delivered, cancelled
    servicesSelected: jsonb('servicesSelected'), // { design: true, print: true, cut: false }
    totalPrice: decimal('totalPrice', { precision: 12, scale: 2 }).notNull(),
    currency: text('currency').notNull().default('USD'),
    notes: text('notes'),
    internalNotes: text('internalNotes'),
    artworkUrl: text('artworkUrl'), // URL to uploaded artwork file
    dueDate: timestamp('dueDate'),
    deliveryDate: timestamp('deliveryDate'),
    deliveryMethod: text('deliveryMethod').default('pickup'), // pickup, delivery
    deliveryAddress: text('deliveryAddress'),
    deliveryCity: text('deliveryCity'),
    deliveryState: text('deliveryState'),
    deliveryPostalCode: text('deliveryPostalCode'),
    deliveryCountry: text('deliveryCountry'),
    specialInstructions: text('specialInstructions'),
    paymentStatus: text('paymentStatus').notNull().default('pending'), // pending, paid, refunded
    paymentReference: text('paymentReference'), // Paystack reference
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('orders_business_id_index').on(table.businessId),
    customerIdIndex: index('orders_customer_id_index').on(table.customerId),
    statusIndex: index('orders_status_index').on(table.status),
  })
)

export const orderItems = pgTable(
  'order_items',
  {
    id: text('id').primaryKey(),
    orderId: text('orderId').notNull().references(() => orders.id, {
      onDelete: 'cascade',
    }),
    materialId: text('materialId').notNull().references(() => printMaterials.id, {
      onDelete: 'cascade',
    }),
    sizeId: text('sizeId').references(() => materialSizes.id, {
      onDelete: 'set null',
    }),
    quantity: integer('quantity').notNull(),
    unitPrice: decimal('unitPrice', { precision: 10, scale: 2 }).notNull(),
    subtotal: decimal('subtotal', { precision: 12, scale: 2 }).notNull(),
    specialInstructions: text('specialInstructions'),
    customizations: jsonb('customizations'), // color, text, etc
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    orderIdIndex: index('order_items_order_id_index').on(table.orderId),
    materialIdIndex: index('order_items_material_id_index').on(table.materialId),
  })
)

export const payments = pgTable(
  'payments',
  {
    id: text('id').primaryKey(),
    orderId: text('orderId').notNull().references(() => orders.id, {
      onDelete: 'cascade',
    }),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    amount: decimal('amount', { precision: 12, scale: 2 }).notNull(),
    currency: text('currency').notNull().default('USD'),
    status: text('status').notNull(), // pending, completed, failed, refunded
    paymentMethod: text('paymentMethod'), // stripe, bank-transfer, cash
    transactionId: text('transactionId'),
    stripePaymentIntentId: text('stripePaymentIntentId'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => ({
    orderIdIndex: index('payments_order_id_index').on(table.orderId),
    businessIdIndex: index('payments_business_id_index').on(table.businessId),
  })
)

export const documents = pgTable(
  'documents',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    orderId: text('orderId').references(() => orders.id, {
      onDelete: 'cascade',
    }),
    name: text('name').notNull(),
    type: text('type').notNull(), // design, proof, invoice, delivery-note
    fileUrl: text('fileUrl').notNull(),
    fileSize: integer('fileSize'),
    uploadedBy: text('uploadedBy').notNull().references(() => user.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('documents_business_id_index').on(table.businessId),
    orderIdIndex: index('documents_order_id_index').on(table.orderId),
  })
)

export const notifications = pgTable(
  'notifications',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    userId: text('userId').notNull().references(() => user.id, {
      onDelete: 'cascade',
    }),
    type: text('type').notNull(), // order_received, order_approved, payment_received, order_ready
    title: text('title').notNull(),
    message: text('message'),
    relatedOrderId: text('relatedOrderId').references(() => orders.id, {
      onDelete: 'set null',
    }),
    read: boolean('read').default(false),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('notifications_business_id_index').on(
      table.businessId
    ),
    userIdIndex: index('notifications_user_id_index').on(table.userId),
  })
)

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    userId: text('userId').notNull().references(() => user.id, {
      onDelete: 'set null',
    }),
    action: text('action').notNull(), // create, update, delete, view
    entityType: text('entityType').notNull(), // order, product, customer
    entityId: text('entityId'),
    changes: jsonb('changes'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('audit_logs_business_id_index').on(table.businessId),
    userIdIndex: index('audit_logs_user_id_index').on(table.userId),
  })
)

export const subscriptionPlans = pgTable('subscription_plans', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  monthlyPrice: decimal('monthlyPrice', { precision: 10, scale: 2 }).notNull(),
  yearlyPrice: decimal('yearlyPrice', { precision: 10, scale: 2 }),
  maxOrders: integer('maxOrders').default(-1),
  maxCustomers: integer('maxCustomers').default(-1),
  maxUsers: integer('maxUsers').default(1),
  features: jsonb('features'),
  active: boolean('active').default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const invitations = pgTable(
  'invitations',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    email: text('email').notNull(),
    role: text('role').notNull(),
    token: text('token').notNull().unique(),
    expiresAt: timestamp('expiresAt').notNull(),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('invitations_business_id_index').on(
      table.businessId
    ),
    emailIndex: index('invitations_email_index').on(table.email),
  })
)

// Print Materials & Pricing Tables
export const printMaterials = pgTable(
  'print_materials',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    name: text('name').notNull(), // Business Cards, Flyers, Banners, etc
    category: text('category').notNull(), // cards, marketing, signage, apparel
    description: text('description'),
    basePrice: decimal('basePrice', { precision: 10, scale: 2 }).notNull(),
    // Standalone service pricing
    designPrice: decimal('designPrice', { precision: 10, scale: 2 }),
    printPrice: decimal('printPrice', { precision: 10, scale: 2 }),
    cutPrice: decimal('cutPrice', { precision: 10, scale: 2 }),
    minimumQuantity: integer('minimumQuantity').default(1),
    maximumQuantity: integer('maximumQuantity'),
    allowCustomSize: boolean('allowCustomSize').default(false),
    specifications: jsonb('specifications'), // material type, paper quality, etc
    active: boolean('active').default(true),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('print_materials_business_id_index').on(table.businessId),
  })
)

export const materialSizes = pgTable(
  'material_sizes',
  {
    id: text('id').primaryKey(),
    materialId: text('materialId').notNull().references(() => printMaterials.id, {
      onDelete: 'cascade',
    }),
    name: text('name').notNull(), // A4, A5, 3x2, Custom
    width: decimal('width', { precision: 10, scale: 2 }),
    height: decimal('height', { precision: 10, scale: 2 }),
    unit: text('unit').notNull().default('inches'), // inches, cm, mm
    priceMultiplier: decimal('priceMultiplier', { precision: 5, scale: 2 }).notNull().default('1.00'),
    active: boolean('active').default(true),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    materialIdIndex: index('material_sizes_material_id_index').on(table.materialId),
  })
)

export const finishingOptions = pgTable(
  'finishing_options',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    name: text('name').notNull(), // Lamination, Binding, Cutting, etc
    description: text('description'),
    pricePerUnit: decimal('pricePerUnit', { precision: 10, scale: 2 }).notNull(),
    applicableTo: jsonb('applicableTo'), // array of material IDs
    active: boolean('active').default(true),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('finishing_options_business_id_index').on(table.businessId),
  })
)

export const pricingRules = pgTable(
  'pricing_rules',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    name: text('name').notNull(),
    materialId: text('materialId').references(() => printMaterials.id, {
      onDelete: 'cascade',
    }),
    ruleType: text('ruleType').notNull(), // quantity_discount, bulk_pricing, express_fee
    conditions: jsonb('conditions'), // { minQuantity: 100, maxQuantity: 500 }
    priceAdjustment: decimal('priceAdjustment', { precision: 10, scale: 2 }),
    adjustmentType: text('adjustmentType').notNull(), // percentage, fixed
    active: boolean('active').default(true),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('pricing_rules_business_id_index').on(table.businessId),
    materialIdIndex: index('pricing_rules_material_id_index').on(table.materialId),
  })
)

// Business Settings Table
export const businessSettings = pgTable(
  'business_settings',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }).unique(),
    currency: text('currency').notNull().default('USD'),
    taxRate: decimal('taxRate', { precision: 5, scale: 2 }).default('0'),
    taxName: text('taxName').default('VAT'),
    expressFeePct: decimal('expressFeePct', { precision: 5, scale: 2 }).default('15'),
    deliveryFeeFixed: decimal('deliveryFeeFixed', { precision: 10, scale: 2 }).default('0'),
    freeDeliveryThreshold: decimal('freeDeliveryThreshold', { precision: 10, scale: 2 }),
    workingDays: jsonb('workingDays').default(['monday', 'tuesday', 'wednesday', 'thursday', 'friday']),
    workingHoursStart: text('workingHoursStart').default('09:00'),
    workingHoursEnd: text('workingHoursEnd').default('17:00'),
    whatsappNumber: text('whatsappNumber'),
    smsEnabled: boolean('smsEnabled').default(false),
    emailEnabled: boolean('emailEnabled').default(true),
    whatsappEnabled: boolean('whatsappEnabled').default(false),
    brandColors: jsonb('brandColors'), // { primary: '#6366f1', secondary: '#8b5cf6' }
    logoUrl: text('logoUrl'),
    termsUrl: text('termsUrl'),
    privacyUrl: text('privacyUrl'),
    allowGuestCheckout: boolean('allowGuestCheckout').default(true),
    requireApproval: boolean('requireApproval').default(false),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('business_settings_business_id_index').on(table.businessId),
  })
)

// Roles & Permissions
export const roles = pgTable(
  'roles',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    name: text('name').notNull(),
    description: text('description'),
    permissions: jsonb('permissions').notNull(), // array of permission strings
    isSystemRole: boolean('isSystemRole').default(false),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('roles_business_id_index').on(table.businessId),
  })
)

export const staffMembers = pgTable(
  'staff_members',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    userId: text('userId').references(() => user.id, {
      onDelete: 'set null',
    }),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone'),
    roleId: text('roleId').references(() => roles.id, {
      onDelete: 'set null',
    }),
    status: text('status').notNull().default('active'), // active, inactive, suspended
    invitedAt: timestamp('invitedAt'),
    joinedAt: timestamp('joinedAt'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('staff_members_business_id_index').on(table.businessId),
    userIdIndex: index('staff_members_user_id_index').on(table.userId),
    emailIndex: index('staff_members_email_index').on(table.email),
  })
)

// Order Status History
export const orderStatusHistory = pgTable(
  'order_status_history',
  {
    id: text('id').primaryKey(),
    orderId: text('orderId').notNull().references(() => orders.id, {
      onDelete: 'cascade',
    }),
    status: text('status').notNull(),
    notes: text('notes'),
    changedBy: text('changedBy').references(() => user.id, {
      onDelete: 'set null',
    }),
    attachments: jsonb('attachments'), // array of file URLs
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    orderIdIndex: index('order_status_history_order_id_index').on(table.orderId),
  })
)

// Invoices
export const invoices = pgTable(
  'invoices',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    orderId: text('orderId').notNull().references(() => orders.id, {
      onDelete: 'cascade',
    }),
    invoiceNumber: text('invoiceNumber').notNull().unique(),
    subtotal: decimal('subtotal', { precision: 12, scale: 2 }).notNull(),
    taxAmount: decimal('taxAmount', { precision: 12, scale: 2 }).default('0'),
    discountAmount: decimal('discountAmount', { precision: 12, scale: 2 }).default('0'),
    total: decimal('total', { precision: 12, scale: 2 }).notNull(),
    currency: text('currency').notNull().default('USD'),
    status: text('status').notNull().default('draft'), // draft, sent, paid, cancelled
    dueDate: timestamp('dueDate'),
    paidAt: timestamp('paidAt'),
    pdfUrl: text('pdfUrl'),
    notes: text('notes'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('invoices_business_id_index').on(table.businessId),
    orderIdIndex: index('invoices_order_id_index').on(table.orderId),
  })
)

// Coupons
export const coupons = pgTable(
  'coupons',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    code: text('code').notNull().unique(),
    description: text('description'),
    discountType: text('discountType').notNull(), // percentage, fixed
    discountValue: decimal('discountValue', { precision: 10, scale: 2 }).notNull(),
    minimumOrderAmount: decimal('minimumOrderAmount', { precision: 10, scale: 2 }),
    maxUses: integer('maxUses'),
    usedCount: integer('usedCount').default(0),
    validFrom: timestamp('validFrom'),
    validUntil: timestamp('validUntil'),
    active: boolean('active').default(true),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('coupons_business_id_index').on(table.businessId),
  })
)

// Support Tickets
export const supportTickets = pgTable(
  'support_tickets',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').references(() => businesses.id, {
      onDelete: 'set null',
    }),
    userId: text('userId').references(() => user.id, {
      onDelete: 'set null',
    }),
    subject: text('subject').notNull(),
    description: text('description').notNull(),
    priority: text('priority').notNull().default('medium'), // low, medium, high, urgent
    status: text('status').notNull().default('open'), // open, in_progress, resolved, closed
    category: text('category'), // technical, billing, general
    assignedTo: text('assignedTo').references(() => user.id, {
      onDelete: 'set null',
    }),
    resolvedAt: timestamp('resolvedAt'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('support_tickets_business_id_index').on(table.businessId),
    userIdIndex: index('support_tickets_user_id_index').on(table.userId),
  })
)

// Analytics Events
export const analyticsEvents = pgTable(
  'analytics_events',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    eventType: text('eventType').notNull(), // order_created, payment_received, customer_registered
    eventData: jsonb('eventData'),
    userId: text('userId').references(() => user.id, {
      onDelete: 'set null',
    }),
    metadata: jsonb('metadata'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('analytics_events_business_id_index').on(table.businessId),
    eventTypeIndex: index('analytics_events_event_type_index').on(table.eventType),
    createdAtIndex: index('analytics_events_created_at_index').on(table.createdAt),
  })
)

// Activity Logs
export const activityLogs = pgTable(
  'activity_logs',
  {
    id: text('id').primaryKey(),
    businessId: text('businessId').notNull().references(() => businesses.id, {
      onDelete: 'cascade',
    }),
    userId: text('userId').references(() => user.id, {
      onDelete: 'set null',
    }),
    action: text('action').notNull(),
    entityType: text('entityType').notNull(),
    entityId: text('entityId'),
    description: text('description'),
    metadata: jsonb('metadata'),
    ipAddress: text('ipAddress'),
    userAgent: text('userAgent'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
  },
  (table) => ({
    businessIdIndex: index('activity_logs_business_id_index').on(table.businessId),
    userIdIndex: index('activity_logs_user_id_index').on(table.userId),
    createdAtIndex: index('activity_logs_created_at_index').on(table.createdAt),
  })
)
