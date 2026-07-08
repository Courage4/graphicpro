import { getProducts } from '@/app/actions/products'
import { db } from '@/lib/db'
import { businessSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Link from 'next/link'

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  const products = await getProducts(businessId)
  
  // Get business settings for currency
  const settings = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))
    .then((rows) => rows[0])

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
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 px-4 sm:px-0">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/dashboard/${businessId}/products/${product.id}`}
            >
              <Card className="p-4 sm:p-6 hover:border-primary hover:shadow-lg transition-all cursor-pointer h-full group">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-gradient-to-br from-primary/20 via-accent/20 to-secondary/20 flex items-center justify-center text-3xl sm:text-4xl group-hover:scale-110 transition-transform">
                    🖨️
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    product.isActive 
                      ? 'bg-green-500/10 text-green-600' 
                      : 'bg-gray-500/10 text-gray-600'
                  }`}>
                    {product.isActive ? 'Active' : 'Inactive'}
                  </div>
                </div>
                
                <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">
                  {product.name}
                </h3>
                
                <p className="text-xs sm:text-sm text-muted-foreground capitalize mb-1">
                  {product.category.replace('-', ' ')}
                </p>
                
                {product.description && (
                  <p className="text-xs sm:text-sm text-muted-foreground mt-2 line-clamp-2">
                    {product.description}
                  </p>
                )}
                
                <div className="mt-4 pt-4 border-t flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Starting from</p>
                    <p className="text-xl sm:text-2xl font-bold text-primary">
                      {currency} {parseFloat(product.basePrice).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Min Qty</p>
                    <p className="font-semibold">{product.minimumQuantity}</p>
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
