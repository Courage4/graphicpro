import { db } from '@/lib/db'
import { printMaterials } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import { getCachedSettings } from '@/lib/cache'

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params

  const [products, settings] = await Promise.all([
    db.select().from(printMaterials).where(eq(printMaterials.businessId, businessId)),
    getCachedSettings(businessId),
  ])

  const currency = settings?.currency || 'GHS'

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Products</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1 sm:mt-2">
            Print products and services we offer
          </p>
        </div>
        <Link href={`/dashboard/${businessId}/products/new`}>
          <Button className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent">
            <span className="mr-1">+</span> Add Product
          </Button>
        </Link>
      </div>

      {products.length === 0 ? (
        <Card className="mx-4 sm:mx-0 p-8 sm:p-12 text-center">
          <div className="text-5xl sm:text-6xl mb-4">📦</div>
          <p className="text-muted-foreground mb-4">No products yet</p>
          <Link href={`/dashboard/${businessId}/products/new`}>
            <Button className="bg-gradient-to-r from-primary to-accent">
              Create Your First Product
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 px-4 sm:px-0">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/dashboard/${businessId}/products/${product.id}`}
            >
              <Card className="p-3 hover:border-primary hover:shadow-lg transition-all cursor-pointer h-full group">
                <div className="flex items-start justify-between mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 via-accent/20 to-secondary/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                    🖨️
                  </div>
                  <div className={`px-1.5 py-0.5 rounded-full text-xs font-semibold ${
                    product.active
                      ? 'bg-green-500/10 text-green-600'
                      : 'bg-gray-500/10 text-gray-600'
                  }`}>
                    {product.active ? 'Active' : 'Inactive'}
                  </div>
                </div>

                <h3 className="font-bold text-sm leading-tight mb-0.5 group-hover:text-primary transition-colors">
                  {product.name}
                </h3>

                <p className="text-xs text-muted-foreground capitalize">
                  {product.category.replace('-', ' ')}
                </p>

                <div className="mt-3 pt-3 border-t flex items-center justify-between">
                  <div>
                    {(() => {
                      const spec = product.specifications as any
                      const isArea = spec?.pricingMode === 'area_based'
                      return (
                        <>
                          <p className="text-xs text-muted-foreground">
                            {isArea ? `per ${spec?.unit === 'sqft' ? 'sq ft' : 'sq inch'}` : 'per piece'}
                          </p>
                          <p className="text-base font-bold text-primary">
                            {currency} {parseFloat(product.basePrice).toFixed(2)}
                          </p>
                        </>
                      )
                    })()}
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Min</p>
                    <p className="text-sm font-semibold">{product.minimumQuantity}</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
