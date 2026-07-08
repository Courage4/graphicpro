import { db } from '@/lib/db'
import { businesses, printMaterials, businessSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default async function ShopPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  
  // Get business
  const business = await db
    .select()
    .from(businesses)
    .where(eq(businesses.id, businessId))
    .then((rows) => rows[0])

  if (!business) {
    notFound()
  }

  // Get business settings
  const settings = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))
    .then((rows) => rows[0])

  // Get materials
  const materials = await db
    .select()
    .from(printMaterials)
    .where(eq(printMaterials.businessId, businessId))

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {settings?.logoUrl || business.logoUrl ? (
              <Image
                src={settings?.logoUrl || business.logoUrl || '/graphicpro_logo.png'}
                alt={business.name}
                width={40}
                height={40}
                className="rounded"
              />
            ) : (
              <Image
                src="/graphicpro_logo.png"
                alt="GraphicPro"
                width={40}
                height={40}
                className="rounded"
              />
            )}
            <div>
              <h1 className="text-xl font-bold">{business.name}</h1>
              <p className="text-sm text-muted-foreground">Professional Printing Services</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={`/${businessId}/track`}>
              <Button variant="outline">Track Order</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-primary text-primary-foreground py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Welcome to {business.name}</h2>
          <p className="text-xl mb-8 opacity-90">
            {business.description || 'Quality printing services for all your needs'}
          </p>
          <Link href="#products">
            <Button size="lg" variant="secondary">
              Browse Products
            </Button>
          </Link>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="container mx-auto px-4 py-12">
        <h3 className="text-3xl font-bold mb-8">Our Products</h3>
        
        {materials.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">No products available at the moment.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {materials.map((material) => (
              <Card key={material.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-muted flex items-center justify-center">
                  <div className="text-6xl">🖨️</div>
                </div>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="text-xl font-semibold">{material.name}</h4>
                    <span className="text-sm bg-secondary/20 text-secondary px-2 py-1 rounded">
                      {material.category}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm mb-4">
                    {material.description || 'High-quality printing service'}
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-primary">
                        {settings?.currency || 'GHC'} {parseFloat(material.basePrice).toLocaleString()}
                      </span>
                      <span className="text-sm text-muted-foreground ml-1">starting from</span>
                    </div>
                  </div>
                  <div className="mt-4 text-sm text-muted-foreground">
                    Min. order: {material.minimumQuantity} units
                  </div>
                  <Link href={`/${businessId}/order?material=${material.id}`}>
                    <Button className="w-full mt-4">
                      Order Now
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Contact Section */}
      <section className="bg-muted py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-2xl font-bold mb-4">Contact Us</h3>
              <div className="space-y-2 text-muted-foreground">
                <p>📧 {business.email}</p>
                {business.phone && <p>📞 {business.phone}</p>}
                {business.city && business.country && (
                  <p>📍 {business.city}, {business.country}</p>
                )}
                {settings?.workingHoursStart && settings?.workingHoursEnd && (
                  <p>🕒 {settings.workingHoursStart} - {settings.workingHoursEnd}</p>
                )}
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-4">Why Choose Us?</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>✓ High-quality printing</li>
                <li>✓ Fast turnaround time</li>
                <li>✓ Competitive pricing</li>
                <li>✓ Professional service</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} {business.name}. Powered by GraphicPro.</p>
        </div>
      </footer>
    </div>
  )
}
