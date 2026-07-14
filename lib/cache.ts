import { unstable_cache } from 'next/cache'
import { db } from '@/lib/db'
import { businesses, businessSettings, printMaterials, businessMembers } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

// Cache business data for 5 minutes — revalidated on update
export const getCachedBusiness = unstable_cache(
  async (businessId: string) => {
    return db
      .select()
      .from(businesses)
      .where(eq(businesses.id, businessId))
      .then((rows) => rows[0] ?? null)
  },
  ['business'],
  { revalidate: 300, tags: ['business'] }
)

// Cache business settings for 5 minutes
export const getCachedSettings = unstable_cache(
  async (businessId: string) => {
    return db
      .select()
      .from(businessSettings)
      .where(eq(businessSettings.businessId, businessId))
      .then((rows) => rows[0] ?? null)
  },
  ['business-settings'],
  { revalidate: 300, tags: ['business-settings'] }
)

// Cache product list for 2 minutes
export const getCachedProducts = unstable_cache(
  async (businessId: string) => {
    return db
      .select()
      .from(printMaterials)
      .where(eq(printMaterials.businessId, businessId))
  },
  ['products'],
  { revalidate: 120, tags: ['products'] }
)

// Cache membership check for 5 minutes
export const getCachedMembership = unstable_cache(
  async (businessId: string, userId: string) => {
    return db
      .select()
      .from(businessMembers)
      .where(eq(businessMembers.businessId, businessId))
      .then((rows) => rows.find((m) => m.userId === userId) ?? null)
  },
  ['membership'],
  { revalidate: 300, tags: ['membership'] }
)
