'use server'

import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

type ActionResult = { error: string | null }

export async function deleteAccount(): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return { error: 'Please sign in again before deleting your account.' }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Account deletion is unavailable: Supabase admin key is missing.')
    return {
      error: 'Account deletion is temporarily unavailable. Please contact support.',
    }
  }

  const { error: signOutError } = await supabase.auth.signOut({
    scope: 'global',
  })

  if (signOutError) {
    console.error('Account deletion session revocation failed:', {
      code: signOutError.code,
      status: signOutError.status,
    })
    return {
      error: 'We could not securely sign out your sessions. Please try again.',
    }
  }

  const admin = createAdminClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
  const { error } = await admin.auth.admin.deleteUser(user.id, false)

  if (error) {
    console.error('Account deletion failed:', {
      code: error.code,
      status: error.status,
    })
    return {
      error: 'We could not delete your account. Please try again later.',
    }
  }

  return { error: null }
}
