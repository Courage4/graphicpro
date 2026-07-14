import { db } from '@/lib/db'
import { businesses, businessSettings, printMaterials } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import StoreProductsPage from '@/components/pages/store/products-page'

export default async function Page({ params }: { params: Promise<{ businessId: string }> }) {
  const { businessId } = await params

  const [business, settings, materials] = await Promise.all([
    db.select().from(businesses).where(eq(businesses.id, businessId)).then((r) => r[0]),
    db.select().from(businessSettings).where(eq(businessSettings.businessId, businessId)).then((r) => r[0]),
    db.select().from(printMaterials).where(eq(printMaterials.businessId, businessId)),
  ])

  if (!business) notFound()

  return <StoreProductsPage businessId={businessId} business={business} settings={settings} materials={materials} />
}
