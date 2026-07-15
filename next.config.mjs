/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },

  // Enable Next.js image optimization (was disabled)
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 7, // 7 days
  },

  // Compress responses
  compress: true,

  // Aggressive static asset caching
  async headers() {
    return [
      {
        source: '/uploads/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/_next/static/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        // Cache public store pages for 60s — exclude api routes
        source: '/:businessId((?!api)[^/]+)',
        headers: [
          { key: 'Cache-Control', value: 'public, s-maxage=60, stale-while-revalidate=300' },
        ],
      },
    ]
  },

  experimental: {
    // Inline critical CSS to reduce render-blocking
    optimizeCss: true,
    // Optimize package imports to reduce bundle size
    optimizePackageImports: ['lucide-react', '@vercel/analytics'],
  },
}

export default nextConfig
