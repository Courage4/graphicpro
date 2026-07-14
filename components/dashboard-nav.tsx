'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'
import Image from 'next/image'

export default function DashboardNav({ 
  businessId,
  businessName,
  logoUrl,
}: { 
  businessId: string
  businessName: string
  logoUrl: string | null
}) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navItems = [
    { href: `/dashboard/${businessId}`, label: 'Overview', icon: '📊' },
    { href: `/dashboard/${businessId}/products`, label: 'Products', icon: '📦' },
    { href: `/dashboard/${businessId}/orders`, label: 'Orders', icon: '📋' },
    { href: `/dashboard/${businessId}/customers`, label: 'Customers', icon: '👥' },
    { href: `/dashboard/${businessId}/settings`, label: 'Settings', icon: '⚙️' },
  ]

  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await authClient.signOut()
    } finally {
      window.location.href = '/sign-in?logout=1'
    }
  }

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
  }

  return (
    <nav className="border-b border-border bg-card sticky top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between">
          {/* Logo & Business Name */}
          <div className="flex items-center gap-3 sm:gap-8">
            <Link href={`/dashboard/${businessId}`} className="flex items-center gap-3">
              {logoUrl ? (
                <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden border-2 border-primary/20 hover:border-primary/50 transition-colors">
                  <Image
                    src={logoUrl}
                    alt={businessName}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center text-primary-foreground font-bold text-lg sm:text-xl shadow-lg">
                  {businessName[0]?.toUpperCase() || 'G'}
                </div>
              )}
              <div className="hidden sm:block">
                <h1 className="text-lg sm:text-xl font-bold">{businessName}</h1>
                <p className="text-xs text-muted-foreground">Dashboard</p>
              </div>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                    }`}
                  >
                    <span className="mr-1.5">{item.icon}</span>
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Desktop Logout Button */}
          <div className="hidden md:block">
            <Button variant="outline" onClick={handleLogout} size="sm" disabled={loggingOut}>
              {loggingOut ? 'Logging out...' : 'Logout'}
            </Button>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-accent/50 transition-colors"
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-card">
          {/* Business Info in Mobile Menu */}
          <div className="px-4 py-3 border-b border-border">
            <div className="flex items-center gap-3">
              {logoUrl ? (
                <div className="relative w-12 h-12 rounded-lg overflow-hidden border-2 border-primary/20">
                  <Image
                    src={logoUrl}
                    alt={businessName}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center text-primary-foreground font-bold text-xl shadow-lg">
                  {businessName[0]?.toUpperCase() || 'G'}
                </div>
              )}
              <div>
                <h2 className="font-bold">{businessName}</h2>
                <p className="text-xs text-muted-foreground">Dashboard</p>
              </div>
            </div>
          </div>
          
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className={`block px-4 py-3 text-sm font-medium rounded-lg transition-all ${
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                  }`}
                >
                  <span className="mr-2 text-base">{item.icon}</span>
                  {item.label}
                </Link>
              )
            })}
            
            <div className="pt-2 mt-2 border-t border-border">
              <Button
                variant="outline"
                onClick={() => { closeMobileMenu(); handleLogout() }}
                className="w-full"
                disabled={loggingOut}
              >
                {loggingOut ? 'Logging out...' : 'Logout'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
