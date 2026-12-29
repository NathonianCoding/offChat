'use server'

import { createClient } from '@/lib/supabase/server'

type UpdatePasswordState = {
  error: string | null
  success: boolean
}

export async function updatePassword(
  _previousState: UpdatePasswordState,
  formData: FormData,
): Promise<UpdatePasswordState> {
  const passwordValue = formData.get('password')
  const confirmationValue = formData.get('password-confirmation')

  if (
    typeof passwordValue !== 'string' ||
    typeof confirmationValue !== 'string'
  ) {
    return { error: 'Enter and confirm your new password.', success: false }
  }

  if (passwordValue.length < 8) {
    return {
      error: 'Your password must be at least 8 characters.',
      success: false,
    }
  }

  if (passwordValue !== confirmationValue) {
    return { error: 'Your passwords do not match.', success: false }
  }

  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return {
        error: 'Your recovery link is invalid or expired. Request a new one.',
        success: false,
      }
    }

    const { error } = await supabase.auth.updateUser({
      password: passwordValue,
    })

    if (error) {
      console.error('Supabase password update failed:', {
        code: error.code,
        status: error.status,
      })
      return {
        error:
          error.code === 'weak_password'
            ? 'Choose a stronger password and try again.'
            : 'We could not update your password. Request a new link or try again.',
        success: false,
      }
    }
  } catch (error) {
    console.error(
      'Password update request failed:',
      error instanceof Error ? error.name : 'Unknown error',
    )
    return {
      error: 'We could not update your password. Please try again.',
      success: false,
    }
  }

  return { error: null, success: true }
}
