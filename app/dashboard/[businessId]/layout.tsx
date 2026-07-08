import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import DashboardNav from '@/components/dashboard-nav'
import { db } from '@/lib/db'
import { businesses, businessSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ businessId: string }>
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    redirect('/sign-in')
  }

  const { businessId } = await params

  // Fetch business and settings for logo
  const business = await db
    .select()
    .from(businesses)
    .where(eq(businesses.id, businessId))
    .then((rows) => rows[0])

  const settings = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))
    .then((rows) => rows[0])

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav 
        businessId={businessId} 
        businessName={business?.name || 'GraphicPro'}
        logoUrl={settings?.logoUrl || null}
      />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">{children}</main>
    </div>
  )
}
