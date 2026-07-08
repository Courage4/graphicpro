import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (session?.user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            GraphicPro
          </h1>
          <div className="space-x-4">
            <Link href="/sign-in">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/register-business">
              <Button className="bg-gradient-to-r from-primary to-accent">Start Free Trial</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-20">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <div className="inline-block mb-6 px-6 py-2 bg-gradient-to-r from-primary/20 via-accent/20 to-secondary/20 backdrop-blur-sm border border-primary/30 text-primary rounded-full text-sm font-semibold">
            ✨ Multi-Tenant SaaS Platform for Printing Businesses
          </div>
          <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent animate-gradient">
            Simplify Your Graphic Design & Printing Business
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed">
            Complete business management system with customer portal, intelligent pricing engine,
            order tracking, staff management, and payment processing. Everything you need in one platform.
          </p>

          <div className="flex gap-4 justify-center flex-wrap mb-8">
            <Link href="/register-business">
              <Button size="lg" className="px-10 h-14 text-lg bg-gradient-to-r from-primary to-accent shadow-xl hover:shadow-2xl hover:scale-105 transition-all">
                Start 14-Day Free Trial →
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button size="lg" variant="outline" className="px-10 h-14 text-lg border-2 border-primary/50 hover:bg-primary/10">
                Sign In to Dashboard
              </Button>
            </Link>
          </div>
          
          <p className="text-sm text-muted-foreground">
            No credit card required • Cancel anytime • Full access to all features
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mb-20">
          <div className="group p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-primary/20 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all hover:scale-105">
            <div className="text-5xl mb-4 group-hover:animate-bounce">📦</div>
            <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">Product Management</h3>
            <p className="text-muted-foreground">
              Create unlimited products with custom materials, sizes, pricing rules, and finishing options
            </p>
          </div>
          
          <div className="group p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-accent/20 hover:border-accent/50 hover:shadow-xl hover:shadow-accent/10 transition-all hover:scale-105">
            <div className="text-5xl mb-4 group-hover:animate-bounce">📋</div>
            <h3 className="font-bold text-xl mb-2 group-hover:text-accent transition-colors">Smart Order System</h3>
            <p className="text-muted-foreground">
              Real-time order tracking, status updates, customer notifications via email, SMS, and WhatsApp
            </p>
          </div>
          
          <div className="group p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-secondary/20 hover:border-secondary/50 hover:shadow-xl hover:shadow-secondary/10 transition-all hover:scale-105">
            <div className="text-5xl mb-4 group-hover:animate-bounce">💳</div>
            <h3 className="font-bold text-xl mb-2 group-hover:text-secondary transition-colors">Payment Integration</h3>
            <p className="text-muted-foreground">
              Seamless Paystack integration with automatic invoicing, receipts, and payment tracking
            </p>
          </div>
          
          <div className="group p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-primary/20 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all hover:scale-105">
            <div className="text-5xl mb-4 group-hover:animate-bounce">🎨</div>
            <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">Customer Portal</h3>
            <p className="text-muted-foreground">
              Beautiful branded storefront for your customers to browse products and place orders
            </p>
          </div>
          
          <div className="group p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-accent/20 hover:border-accent/50 hover:shadow-xl hover:shadow-accent/10 transition-all hover:scale-105">
            <div className="text-5xl mb-4 group-hover:animate-bounce">💰</div>
            <h3 className="font-bold text-xl mb-2 group-hover:text-accent transition-colors">Pricing Engine</h3>
            <p className="text-muted-foreground">
              Intelligent pricing with quantity discounts, express fees, delivery charges, and taxes
            </p>
          </div>
          
          <div className="group p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-secondary/20 hover:border-secondary/50 hover:shadow-xl hover:shadow-secondary/10 transition-all hover:scale-105">
            <div className="text-5xl mb-4 group-hover:animate-bounce">👥</div>
            <h3 className="font-bold text-xl mb-2 group-hover:text-secondary transition-colors">Staff Management</h3>
            <p className="text-muted-foreground">
              Role-based access control, staff permissions, activity logs, and team collaboration
            </p>
          </div>
          
          <div className="group p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-primary/20 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 transition-all hover:scale-105">
            <div className="text-5xl mb-4 group-hover:animate-bounce">📊</div>
            <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">Analytics & Reports</h3>
            <p className="text-muted-foreground">
              Revenue tracking, best-selling products, customer insights, and exportable reports
            </p>
          </div>
          
          <div className="group p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-accent/20 hover:border-accent/50 hover:shadow-xl hover:shadow-accent/10 transition-all hover:scale-105">
            <div className="text-5xl mb-4 group-hover:animate-bounce">🔔</div>
            <h3 className="font-bold text-xl mb-2 group-hover:text-accent transition-colors">Multi-Channel Notifications</h3>
            <p className="text-muted-foreground">
              Automated notifications via Email (Resend), SMS, and WhatsApp API for order updates
            </p>
          </div>
          
          <div className="group p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-secondary/20 hover:border-secondary/50 hover:shadow-xl hover:shadow-secondary/10 transition-all hover:scale-105">
            <div className="text-5xl mb-4 group-hover:animate-bounce">📁</div>
            <h3 className="font-bold text-xl mb-2 group-hover:text-secondary transition-colors">File Management</h3>
            <p className="text-muted-foreground">
              Upload and manage design files with support for AI, PSD, PDF, PNG, JPEG, SVG, and ZIP
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary/20 via-accent/20 to-secondary/20 p-12 text-center border-2 border-primary/30 shadow-2xl">
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
          <div className="relative">
            <h2 className="text-4xl font-bold mb-4">
              Ready to Transform Your Printing Business?
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join hundreds of printing companies already using GraphicPro to streamline operations
            </p>
            <Link href="/register-business">
              <Button size="lg" className="px-12 h-16 text-xl bg-gradient-to-r from-primary to-accent shadow-2xl hover:scale-110 transition-all">
                Start Your Free Trial Today →
              </Button>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 backdrop-blur-sm py-8 mt-20">
        <div className="mx-auto max-w-7xl px-4 text-center text-muted-foreground">
          <p>© 2024 GraphicPro. All rights reserved.</p>
          <p className="text-sm mt-2">Built for the modern printing industry</p>
        </div>
      </footer>
    </div>
  )
}
