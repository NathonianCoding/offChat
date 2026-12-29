'use server'

import { getApplicationUrl } from '@/lib/app-url'
import { createClient } from '@/lib/supabase/server'

type ResetPasswordState = {
  error: string | null
  success: string | null
}

export async function requestPasswordReset(
  _previousState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const emailValue = formData.get('email')
  if (typeof emailValue !== 'string') {
    return { error: 'Enter a valid email address.', success: null }
  }

  const email = emailValue.trim()
  const validEmail =
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  if (!validEmail) {
    return { error: 'Enter a valid email address.', success: null }
  }

  const appUrl = getApplicationUrl()
  if (!appUrl) {
    return {
      error: 'Password recovery is temporarily unavailable. Please try again later.',
      success: null,
    }
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: new URL(
        '/auth/callback?next=/update-password',
        appUrl,
      ).toString(),
    })

    if (error) {
      console.error('Supabase password recovery request failed:', {
        code: error.code,
        status: error.status,
      })
      return {
        error: 'We could not send a reset link. Please try again later.',
        success: null,
      }
    }
  } catch (error) {
    console.error(
      'Password recovery request failed:',
      error instanceof Error ? error.name : 'Unknown error',
    )
    return {
      error: 'We could not send a reset link. Please try again later.',
      success: null,
    }
  }

  return {
    error: null,
    success:
      'If an account exists for that email, we will send a password reset link.',
  }
}
