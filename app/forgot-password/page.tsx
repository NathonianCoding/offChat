import { Suspense } from 'react'
import ForgotPasswordForm from './forgot-password-form'

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<ForgotPasswordLoading />}>
      <ForgotPasswordForm />
    </Suspense>
  )
}

function ForgotPasswordLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fbfaff] px-6 py-12">
      <section
        role="status"
        aria-label="Loading password recovery"
        className="w-full max-w-md rounded-3xl border border-[#eee9f6] bg-white p-8 shadow-xl sm:p-10"
      >
        <span className="sr-only">Loading password recovery</span>
        <div aria-hidden="true" className="animate-pulse">
          <div className="h-9 w-28 rounded-lg bg-[#eee9f6]" />
          <div className="mt-8 h-9 w-56 rounded-lg bg-[#eee9f6]" />
          <div className="mt-3 h-5 w-full rounded bg-[#f5f2fa]" />
          <div className="mt-8 h-12 rounded-xl bg-[#f5f2fa]" />
          <div className="mt-5 h-12 rounded-xl bg-[#6d4bd1]/20" />
        </div>
      </section>
    </main>
  )
}
