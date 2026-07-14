import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { businessMembers } from '@/lib/db/schema'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import DashboardRedirectPage from '@/components/pages/dashboard/dashboard-redirect-page'

export default async function Page() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in')

  const userBusinesses = await db
    .select()
    .from(businessMembers)
    .where(eq(businessMembers.userId, session.user.id))

  if (userBusinesses.length > 0) redirect(`/dashboard/${userBusinesses[0].businessId}`)

  return <DashboardRedirectPage />
}
