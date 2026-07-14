import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ logout?: string }>
}) {
  const { logout } = await searchParams
  if (!logout) {
    const session = await auth.api.getSession({ headers: await headers() })
    if (session?.user) redirect('/')
  }
  return <AuthForm mode="sign-up" />
}
