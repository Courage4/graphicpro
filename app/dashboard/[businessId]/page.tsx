import { getCurrentBusinessContext } from '@/app/actions/business'
import { getOrders } from '@/app/actions/orders'
import { getCustomers } from '@/app/actions/customers'
import { getProducts } from '@/app/actions/products'
import { Card } from '@/components/ui/card'
import Link from 'next/link'

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  const { business } = await getCurrentBusinessContext(businessId)
  const orders = await getOrders(businessId)
  const customers = await getCustomers(businessId)
  const products = await getProducts(businessId)

  const totalRevenue = orders.reduce((sum, order) => {
    return sum + (parseFloat(order.totalPrice as unknown as string) || 0)
  }, 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{business.name}</h1>
        <p className="text-muted-foreground mt-2">{business.description}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-6">
          <div className="text-sm text-muted-foreground">Total Orders</div>
          <div className="text-3xl font-bold mt-2">{orders.length}</div>
        </Card>
        <Card className="p-6">
          <div className="text-sm text-muted-foreground">Active Customers</div>
          <div className="text-3xl font-bold mt-2">{customers.length}</div>
        </Card>
        <Card className="p-6">
          <div className="text-sm text-muted-foreground">Products</div>
          <div className="text-3xl font-bold mt-2">{products.length}</div>
        </Card>
        <Card className="p-6">
          <div className="text-sm text-muted-foreground">Revenue</div>
          <div className="text-3xl font-bold mt-2">GHC {totalRevenue.toFixed(2)}</div>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <Link
              href={`/dashboard/${businessId}/products/new`}
              className="block px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-center"
            >
              Add New Product
            </Link>
            <Link
              href={`/dashboard/${businessId}/customers`}
              className="block px-4 py-2 rounded-lg border border-border hover:bg-accent transition-colors text-center"
            >
              View All Customers
            </Link>
            <Link
              href={`/dashboard/${businessId}/orders`}
              className="block px-4 py-2 rounded-lg border border-border hover:bg-accent transition-colors text-center"
            >
              View All Orders
            </Link>
          </div>
        </Card>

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
