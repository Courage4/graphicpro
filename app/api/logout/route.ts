import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET() {
  const reqHeaders = await headers()
  await auth.api.signOut({ headers: reqHeaders }).catch(() => {})

  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const res = NextResponse.redirect(`${base}/sign-in?logout=true`)

  const cookieOptions = {
    path: '/',
    maxAge: 0,
    expires: new Date(0),
    httpOnly: true,
    secure: true,
    sameSite: 'none' as const,
  }

  res.cookies.set('better-auth.session_token', '', cookieOptions)
  res.cookies.set('__Secure-better-auth.session_token', '', cookieOptions)
  res.cookies.set('better-auth.session_token', '', { ...cookieOptions, secure: false, sameSite: 'lax' })

  return res
}
