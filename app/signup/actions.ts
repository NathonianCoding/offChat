'use server'

import { getApplicationUrl } from '@/lib/app-url'
import { createClient } from '@/lib/supabase/server'

type SignupState = {
  error: string | null
  success: string | null
}

export async function signUp(
  _previousState: SignupState,
  formData: FormData
): Promise<SignupState> {
  const emailValue = formData.get('email')
  const passwordValue = formData.get('password')
  const confirmationValue = formData.get('password-confirmation')
  const usernameValue = formData.get('username')

  if (
    typeof emailValue !== 'string' ||
    typeof passwordValue !== 'string' ||
    typeof confirmationValue !== 'string' ||
    typeof usernameValue !== 'string'
  ) {
    return {
      error: 'Enter an email, password, confirm your password, and username.',
      success: null,
    }
  }

  const email = emailValue.trim()
  const password = passwordValue
  const confirmation = confirmationValue
  const username = usernameValue.trim()

  if (!email || !password || !username) {
    return { error: 'Enter an email, password, and username.', success: null }
  }

  if (password !== confirmation) {
    return { error: 'Your passwords do not match.', success: null }
  }

  if (password.length < 8) {
    return {
      error: 'Your password must be at least 8 characters.',
      success: null,
    }
  }

  if (username.length > 64 || /[\u0000-\u001f\u007f]/.test(username)) {
    return {
      error: 'Choose a username up to 64 characters long.',
      success: null,
    }
  }

  const appUrl = getApplicationUrl()
  if (!appUrl) {
    return {
      error: 'Registration is unavailable because APP_URL is not configured correctly.',
      success: null,
    }
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
        emailRedirectTo: new URL('/auth/confirm', appUrl).toString(),
      },
    })

    if (error) {
      console.error('Supabase sign-up failed:', {
        code: error.code,
        status: error.status,
      })

      if (error.code === 'weak_password') {
        return {
          error: 'Choose a stronger password and try again.',
          success: null,
        }
      }

      return {
        error:
          'We could not create your account with those details. Please check them and try again.',
        success: null,
      }
    }
  } catch (error) {
    console.error(
      'Supabase sign-up request failed:',
      error instanceof Error ? error.name : 'Unknown error'
    )
    return {
      error: 'We could not reach the registration service. Please try again.',
      success: null,
    }
  }

  return {
    error: null,
    success:
      'Check your inbox for a confirmation link.'
  }
}