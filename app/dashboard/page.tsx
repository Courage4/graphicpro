import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { businessMembers } from '@/lib/db/schema'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import RegisterBusinessForm from '@/components/register-business-form'

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    redirect('/sign-in')
  }

  // Get user's businesses
  const userBusinesses = await db
    .select()
    .from(businessMembers)
    .where(eq(businessMembers.userId, session.user.id))

  // If user has a business, redirect to it
  if (userBusinesses.length > 0) {
    redirect(`/dashboard/${userBusinesses[0].businessId}`)
  }

  // Show business registration form
  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <h1 className="text-2xl font-bold">GraphicPro</h1>
        </div>
      </nav>

      <div className="mx-auto max-w-md px-4 py-20">
        <h1 className="text-3xl font-bold mb-2">Create Your Business</h1>
        <p className="text-muted-foreground mb-8">
          Set up your first business to get started with GraphicPro
        </p>
        <RegisterBusinessForm />
      </div>
    </div>
  )
}
