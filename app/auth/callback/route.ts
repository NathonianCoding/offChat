import { getApplicationUrl } from '@/lib/app-url'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const appUrl = getApplicationUrl()

  if (!appUrl) {
    return new Response('APP_URL is not configured correctly.', { status: 500 })
  }

  const code = new URL(request.url).searchParams.get('code')
  if (!code) {
    return NextResponse.redirect(
      new URL('/forgot-password?error=link', appUrl),
    )
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error('Supabase recovery code exchange failed:', {
        code: error.code,
        status: error.status,
      })
      return NextResponse.redirect(
        new URL('/forgot-password?error=link', appUrl),
      )
    }
  } catch (error) {
    console.error(
      'Supabase recovery callback failed:',
      error instanceof Error ? error.name : 'Unknown error',
    )
    return NextResponse.redirect(
      new URL('/forgot-password?error=link', appUrl),
    )
  }

  return NextResponse.redirect(new URL('/update-password', appUrl))
}
