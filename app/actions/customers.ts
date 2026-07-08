'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { customers } from '@/lib/db/schema'
import { and, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getCurrentBusinessContext } from './business'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getCustomers(businessId: string) {
  await getCurrentBusinessContext(businessId)

  return db
    .select()
    .from(customers)
    .where(eq(customers.businessId, businessId))
}

export async function getCustomer(businessId: string, customerId: string) {
  await getCurrentBusinessContext(businessId)

  const result = await db
    .select()
    .from(customers)
    .where(and(eq(customers.id, customerId), eq(customers.businessId, businessId)))

  return result[0] || null
}

export async function createCustomer(
  businessId: string,
  data: {
    name: string
    email: string
    phone?: string
    company?: string
    country?: string
    city?: string
    state?: string
    postalCode?: string
    street?: string
    notes?: string
  }
) {
  await getCurrentBusinessContext(businessId)

  const customerId = Math.random().toString(36).substring(7)

  await db.insert(customers).values({
    id: customerId,
    businessId,
    name: data.name,
    email: data.email,
    phone: data.phone,
    company: data.company,
    country: data.country,
    city: data.city,
    state: data.state,
    postalCode: data.postalCode,
    street: data.street,
    notes: data.notes,
  })

  revalidatePath(`/dashboard/${businessId}/customers`)
  return customerId
}

export async function updateCustomer(
  businessId: string,
  customerId: string,
  data: Partial<typeof customers.$inferInsert>
) {
  await getCurrentBusinessContext(businessId)

  await db
    .update(customers)
    .set(data)
    .where(and(eq(customers.id, customerId), eq(customers.businessId, businessId)))

  revalidatePath(`/dashboard/${businessId}/customers`)
}

export async function deleteCustomer(businessId: string, customerId: string) {
  await getCurrentBusinessContext(businessId)

  await db
    .delete(customers)
    .where(and(eq(customers.id, customerId), eq(customers.businessId, businessId)))

  revalidatePath(`/dashboard/${businessId}/customers`)
}
