import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { orders, customers, printMaterials } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import BusinessQRCard from '@/components/business-qr-card'
import { getCachedBusiness, getCachedMembership } from '@/lib/cache'

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in')

  // Verify membership (cached) + fetch counts in parallel
  const [membership, orderRows, customerRows, productRows] = await Promise.all([
    getCachedMembership(businessId, session.user.id),
    db.select({ id: orders.id, totalPrice: orders.totalPrice })
      .from(orders).where(eq(orders.businessId, businessId)),
    db.select({ id: customers.id })
      .from(customers).where(eq(customers.businessId, businessId)),
    db.select({ id: printMaterials.id })
      .from(printMaterials).where(eq(printMaterials.businessId, businessId)),
  ])

  if (!membership) redirect('/dashboard')

  const business = await getCachedBusiness(businessId)
  if (!business) redirect('/dashboard')

  const totalRevenue = orderRows.reduce((sum, o) => sum + (parseFloat(o.totalPrice as string) || 0), 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{business.name}</h1>
        {business.description && <p className="text-muted-foreground mt-2">{business.description}</p>}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-6">
          <div className="text-sm text-muted-foreground">Total Orders</div>
          <div className="text-3xl font-bold mt-2">{orderRows.length}</div>
        </Card>
        <Card className="p-6">
          <div className="text-sm text-muted-foreground">Customers</div>
          <div className="text-3xl font-bold mt-2">{customerRows.length}</div>
        </Card>
        <Card className="p-6">
          <div className="text-sm text-muted-foreground">Products</div>
          <div className="text-3xl font-bold mt-2">{productRows.length}</div>
        </Card>
        <Card className="p-6">
          <div className="text-sm text-muted-foreground">Revenue</div>
          <div className="text-3xl font-bold mt-2">GHC {totalRevenue.toFixed(2)}</div>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <Link href={`/dashboard/${businessId}/products/new`} className="block px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-center">
              Add New Product
            </Link>
            <Link href={`/dashboard/${businessId}/customers`} className="block px-4 py-2 rounded-lg border border-border hover:bg-accent transition-colors text-center">
              View All Customers
            </Link>
            <Link href={`/dashboard/${businessId}/orders`} className="block px-4 py-2 rounded-lg border border-border hover:bg-accent transition-colors text-center">
              View All Orders
            </Link>
          </div>
        </Card>

        <BusinessQRCard businessId={businessId} businessName={business.name} />

        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Business Information</h2>
          <div className="space-y-3 text-sm">
            <div>
              <span className="text-muted-foreground">Type:</span>
              <span className="ml-2 font-medium capitalize">{business.businessType}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Plan:</span>
              <span className="ml-2 font-medium capitalize">{business.subscriptionPlan}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Email:</span>
              <span className="ml-2 font-medium">{business.email}</span>
            </div>
            {business.phone && (
              <div>
                <span className="text-muted-foreground">Phone:</span>
                <span className="ml-2 font-medium">{business.phone}</span>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
