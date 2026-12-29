import { io } from 'next/cache'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import UpdatePasswordForm from './update-password-form'

export default function UpdatePasswordPage() {
  return (
    <Suspense fallback={<UpdatePasswordLoading />}>
      <AuthenticatedUpdatePassword />
    </Suspense>
  )
}

async function AuthenticatedUpdatePassword() {
  await io()
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/forgot-password?error=link')
  }

  return <UpdatePasswordForm />
}

function UpdatePasswordLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fbfaff] px-6 py-12">
      <section
        role="status"
        aria-label="Verifying recovery link"
        className="w-full max-w-md rounded-3xl border border-[#eee9f6] bg-white p-8 shadow-xl sm:p-10"
      >
        <span className="sr-only">Verifying recovery link</span>
        <div aria-hidden="true" className="animate-pulse">
          <div className="h-9 w-28 rounded-lg bg-[#eee9f6]" />
          <div className="mt-8 h-9 w-56 rounded-lg bg-[#eee9f6]" />
          <div className="mt-3 h-5 w-full rounded bg-[#f5f2fa]" />
          <div className="mt-8 h-12 rounded-xl bg-[#f5f2fa]" />
          <div className="mt-4 h-12 rounded-xl bg-[#f5f2fa]" />
          <div className="mt-5 h-12 rounded-xl bg-[#6d4bd1]/20" />
        </div>
      </section>
    </main>
  )
}
