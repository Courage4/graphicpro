'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { businesses, businessMembers } from '@/lib/db/schema'
import { and, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getBusinesses() {
  const userId = await getUserId()
  
  const userBusinesses = await db
    .select()
    .from(businessMembers)
    .where(eq(businessMembers.userId, userId))
  
  if (userBusinesses.length === 0) return []
  
  const businessIds = userBusinesses.map(b => b.businessId)
  
  return db
    .select()
    .from(businesses)
    .where(eq(businesses.id, businessIds[0]))
}

export async function createBusiness(data: {
  name: string
  email: string
  businessType: string
  country?: string
  city?: string
  phone?: string
  website?: string
  description?: string
}) {
  const userId = await getUserId()
  
  const businessId = Math.random().toString(36).substring(7)
  
  await db.insert(businesses).values({
    id: businessId,
    name: data.name,
    email: data.email,
    businessType: data.businessType,
    country: data.country,
    city: data.city,
    phone: data.phone,
    website: data.website,
    description: data.description,
    userId,
  })
  
  await db.insert(businessMembers).values({
    id: Math.random().toString(36).substring(7),
    businessId,
    userId,
    role: 'owner',
  })
  
  revalidatePath('/dashboard')
  redirect(`/dashboard/${businessId}`)
}

export async function getCurrentBusinessContext(businessId: string) {
  const userId = await getUserId()
  
  const membership = await db
    .select()
    .from(businessMembers)
    .where(
      and(
        eq(businessMembers.businessId, businessId),
        eq(businessMembers.userId, userId)
      )
    )
  
  if (!membership || membership.length === 0) {
    throw new Error('Access denied')
  }
  
  const business = await db
    .select()
    .from(businesses)
    .where(eq(businesses.id, businessId))
  
  if (!business || business.length === 0) {
    throw new Error('Business not found')
  }
  
  return {
    business: business[0],
    role: membership[0].role,
  }
}

export async function updateBusiness(businessId: string, data: Partial<typeof businesses.$inferInsert>) {
  const userId = await getUserId()
  
  const { role } = await getCurrentBusinessContext(businessId)
  
  if (role !== 'owner' && role !== 'admin') {
    throw new Error('Insufficient permissions')
  }
  
  await db
    .update(businesses)
    .set(data)
    .where(eq(businesses.id, businessId))
  
  revalidatePath(`/dashboard/${businessId}`)
}

export async function getBusinessMembers(businessId: string) {
  await getCurrentBusinessContext(businessId)
  
  return db
    .select()
    .from(businessMembers)
    .where(eq(businessMembers.businessId, businessId))
}
