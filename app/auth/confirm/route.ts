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
      new URL('/signup?error=confirmation', appUrl)
    )
  }

  let confirmed = false

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    confirmed = !error
  } catch (error) {
    console.error(
      'Supabase email confirmation failed:',
      error instanceof Error ? error.name : 'Unknown error'
    )
  }

  return NextResponse.redirect(
    new URL(
      confirmed ? '/signup?confirmed=1' : '/signup?error=confirmation',
      appUrl
    )
  )
}