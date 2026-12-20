'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type LoginState = {
  error: string | null
}

const invalidCredentialsMessage = 'Email or password is incorrect.'

export async function signIn(
  _previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const emailValue = formData.get('email')
  const passwordValue = formData.get('password')

  if (typeof emailValue !== 'string' || typeof passwordValue !== 'string') {
    return { error: 'Enter a valid email and password.' }
  }

  const email = emailValue.trim()
  const password = passwordValue
  const validEmail =
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  if (!validEmail || !password) {
    return { error: 'Enter a valid email and password.' }
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.error('Supabase sign-in failed:', {
        code: error.code,
        status: error.status,
      })
      return { error: invalidCredentialsMessage }
    }
  } catch (error) {
    console.error(
      'Supabase sign-in request failed:',
      error instanceof Error ? error.name : 'Unknown error'
    )
    return {
      error: 'We could not reach the sign-in service. Please try again.',
    }
  }
  console.log("Sign-in successful")
  redirect('/dashboard')
}