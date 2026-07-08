import { getCustomers } from '@/app/actions/customers'
import { db } from '@/lib/db'
import { businessSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Link from 'next/link'

export default async function CustomersPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  const customers = await getCustomers(businessId)

  // Get business settings for currency
  const settings = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))
    .then((rows) => rows[0])

  const currency = settings?.currency || 'GHS'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Customers</h1>
          <p className="text-muted-foreground mt-2">Manage your customer database</p>
        </div>
        <Link href={`/dashboard/${businessId}/customers/new`}>
          <Button>Add Customer</Button>
        </Link>
      </div>

      {customers.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-4">No customers yet</p>
          <Link href={`/dashboard/${businessId}/customers/new`}>
            <Button>Add Your First Customer</Button>
          </Link>
        </Card>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold">Name</th>
                <th className="text-left py-3 px-4 font-semibold">Email</th>
                <th className="text-left py-3 px-4 font-semibold">Company</th>
                <th className="text-left py-3 px-4 font-semibold">Phone</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id} className="border-b border-border hover:bg-muted/50">
                  <td className="py-3 px-4 font-medium">{customer.name}</td>
                  <td className="py-3 px-4">{customer.email}</td>
                  <td className="py-3 px-4">{customer.company || '-'}</td>
                  <td className="py-3 px-4">{customer.phone || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
