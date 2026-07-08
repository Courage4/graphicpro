import { db } from '@/lib/db'
import { businesses, businessSettings, printMaterials } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Image from 'next/image'

export default async function BusinessPage({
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
      <nav className="border-b border-border bg-card sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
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
          </div>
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

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5"></div>
        {/* Animated gradient orbs */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="relative mx-auto max-w-7xl px-4 text-center">
          <div className="inline-block mb-6 px-6 py-2 bg-gradient-to-r from-primary/20 via-accent/20 to-secondary/20 backdrop-blur-sm border border-primary/30 text-primary rounded-full text-sm font-semibold shadow-lg">
            ✨ Professional Quality • ⚡ Fast Turnaround • 🚚 Delivery Available
          </div>
          <h2 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent animate-gradient">
            Professional Printing Services
          </h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            {business.description ||
              'High-quality printing for all your business needs. From business cards to banners, we deliver excellence.'}
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href={`/${businessId}/order`}>
              <Button size="lg" className="px-10 h-14 text-lg shadow-xl hover:shadow-2xl transition-all bg-gradient-to-r from-primary to-accent hover:scale-105">
                Start Your Order →
              </Button>
            </Link>
            <Link href={`/${businessId}/products`}>
              <Button size="lg" variant="outline" className="px-10 h-14 text-lg border-2 border-primary/50 hover:bg-primary/10 hover:border-primary transition-all">
                Browse Products
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold mb-4">Our Products</h3>
            <p className="text-muted-foreground text-lg">
              Choose from our wide range of printing services
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {materials.slice(0, 6).map((material) => (
              <Card key={material.id} className="group relative p-6 hover:shadow-2xl hover:shadow-primary/20 hover:scale-105 transition-all duration-300 border-2 hover:border-primary/50 overflow-hidden">
                {/* Gradient background on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative">
                  <div className="aspect-square bg-gradient-to-br from-primary/20 via-accent/20 to-secondary/20 rounded-xl mb-4 flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                    <span className="text-7xl group-hover:animate-bounce">🖨️</span>
                  </div>
                  <h4 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">{material.name}</h4>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                    {material.description}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-primary/20">
                    <div>
                      <p className="text-xs text-muted-foreground">Starting from</p>
                      <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                        {settings?.currency || 'GHC'} {material.basePrice}
                      </span>
                    </div>
                    <Link href={`/${businessId}/order?material=${material.id}`}>
                      <Button size="sm" className="shadow-lg hover:shadow-xl bg-gradient-to-r from-primary to-accent hover:scale-110 transition-all">
                        Order Now →
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link href={`/${businessId}/products`}>
              <Button variant="outline" size="lg" className="px-8">
                View All Products
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-accent/5 to-secondary/5"></div>
        <div className="relative mx-auto max-w-7xl px-4">
          <h3 className="text-4xl font-bold text-center mb-12 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            Why Choose Us
          </h3>
          <div className="grid gap-8 md:grid-cols-3">
            <div className="group text-center p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-primary/20 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all hover:scale-105">
              <div className="text-5xl mb-4 group-hover:animate-bounce">⚡</div>
              <h4 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">Fast Turnaround</h4>
              <p className="text-muted-foreground text-sm">
                Express service available for urgent orders
              </p>
            </div>
            <div className="group text-center p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-accent/20 hover:border-accent/50 hover:shadow-xl hover:shadow-accent/10 transition-all hover:scale-105">
              <div className="text-5xl mb-4 group-hover:animate-bounce">✨</div>
              <h4 className="font-semibold text-lg mb-2 group-hover:text-accent transition-colors">Premium Quality</h4>
              <p className="text-muted-foreground text-sm">
                Professional printing with attention to detail
              </p>
            </div>
            <div className="group text-center p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-secondary/20 hover:border-secondary/50 hover:shadow-xl hover:shadow-secondary/10 transition-all hover:scale-105">
              <div className="text-5xl mb-4 group-hover:animate-bounce">🚚</div>
              <h4 className="font-semibold text-lg mb-2 group-hover:text-secondary transition-colors">Delivery Available</h4>
              <p className="text-muted-foreground text-sm">
                We deliver to your doorstep
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h3 className="text-3xl font-bold mb-8">Get in Touch</h3>
          <div className="grid gap-8 md:grid-cols-3 max-w-3xl mx-auto">
            {business.phone && (
              <div>
                <div className="text-2xl mb-2">📞</div>
                <p className="font-semibold mb-1">Phone</p>
                <p className="text-muted-foreground">{business.phone}</p>
              </div>
            )}
            {business.email && (
              <div>
                <div className="text-2xl mb-2">📧</div>
                <p className="font-semibold mb-1">Email</p>
                <p className="text-muted-foreground">{business.email}</p>
              </div>
            )}
            {(business.city || business.state) && (
              <div>
                <div className="text-2xl mb-2">📍</div>
                <p className="font-semibold mb-1">Location</p>
                <p className="text-muted-foreground">
                  {business.city}
                  {business.city && business.state && ', '}
                  {business.state}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-muted-foreground">
          <p>© 2024 {business.name}. All rights reserved.</p>
          <p className="text-sm mt-2">Powered by GraphicPro</p>
        </div>
      </footer>
    </div>
  )
}
