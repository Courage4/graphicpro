import { db } from '@/lib/db'
import { businesses, businessSettings, printMaterials } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Image from 'next/image'

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  
  const business = await db
    .select()
    .from(businesses)
    .where(eq(businesses.id, businessId))
    .then((rows) => rows[0])

  if (!business) {
    notFound()
  }

  const settings = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))
    .then((rows) => rows[0])

  const materials = await db
    .select()
    .from(printMaterials)
    .where(eq(printMaterials.businessId, businessId))

  // Group by category
  const categories = [...new Set(materials.map((m) => m.category))]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <nav className="border-b border-border bg-card sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <Link href={`/${businessId}`} className="flex items-center gap-3">
            {settings?.logoUrl ? (
              <Image
                src={settings.logoUrl}
                alt={business.name}
                width={40}
                height={40}
                className="rounded"
              />
            ) : (
              <div className="w-10 h-10 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold">
                {business.name[0]}
              </div>
            )}
            <h1 className="text-2xl font-bold">{business.name}</h1>
          </Link>
          <div className="space-x-4">
            <Link href={`/${businessId}/track`}>
              <Button variant="ghost">Track Order</Button>
            </Link>
            <Link href={`/${businessId}/order`}>
              <Button>Place Order</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            Our Products
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Explore our complete range of professional printing services
          </p>
        </div>

        {categories.map((category) => {
          const categoryMaterials = materials.filter((m) => m.category === category)
          return (
            <div key={category} className="mb-16">
              <div className="flex items-center gap-3 mb-8">
                <div className="h-1 flex-1 bg-gradient-to-r from-transparent via-primary/50 to-primary rounded"></div>
                <h3 className="text-3xl font-semibold capitalize bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  {category.replace('-', ' ')}
                </h3>
                <div className="h-1 flex-1 bg-gradient-to-l from-transparent via-primary/50 to-primary rounded"></div>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {categoryMaterials.map((material) => (
                  <Card
                    key={material.id}
                    className="group relative p-6 hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 border-2 hover:border-primary/50 hover:scale-105 overflow-hidden"
                  >
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    
                    <div className="relative">
                      <div className="aspect-square bg-gradient-to-br from-primary/20 via-accent/20 to-secondary/20 rounded-lg mb-4 flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                        <span className="text-6xl group-hover:animate-bounce">🖨️</span>
                      </div>
                      <h4 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
                        {material.name}
                      </h4>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                        {material.description}
                      </p>
                      <div className="space-y-2 text-sm text-muted-foreground mb-4 pb-4 border-b border-primary/20">
                        <p className="flex items-center gap-2">
                          <span className="text-primary">•</span>
                          Minimum: {material.minimumQuantity} units
                        </p>
                        {material.maximumQuantity && (
                          <p className="flex items-center gap-2">
                            <span className="text-secondary">•</span>
                            Maximum: {material.maximumQuantity} units
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground">Starting from</p>
                          <span className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                            {settings?.currency || 'GHC'}{' '}
                            {material.basePrice}
                          </span>
                        </div>
                        <Link
                          href={`/${businessId}/order?material=${material.id}`}
                        >
                          <Button size="sm" className="shadow-lg hover:shadow-xl bg-gradient-to-r from-primary to-accent hover:scale-110 transition-all">
                            Order Now
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )
        })}

        {materials.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-6">📭</div>
            <p className="text-muted-foreground text-lg">
              No products available at the moment.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8 mt-12">
        <div className="mx-auto max-w-7xl px-4 text-center text-muted-foreground">
          <p>© 2024 {business.name}. All rights reserved.</p>
          <p className="text-sm mt-2">Powered by GraphicPro</p>
        </div>
      </footer>
    </div>
  )
}
