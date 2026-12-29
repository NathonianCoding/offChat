'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useState, type FormEvent } from 'react'
import { updatePassword } from './actions'

const initialState = {
  error: null,
  success: false,
}

export default function UpdatePasswordForm() {
  const router = useRouter()
  const [state, formAction, pending] = useActionState(
    updatePassword,
    initialState,
  )
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [confirmationError, setConfirmationError] = useState<string | null>(
    null,
  )

  useEffect(() => {
    if (!state.success) {
      return
    }

    const timeout = window.setTimeout(() => router.replace('/login'), 1500)
    return () => window.clearTimeout(timeout)
  }, [router, state.success])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (password !== confirmation) {
      event.preventDefault()
      setConfirmationError('Your passwords do not match.')
      return
    }

    setConfirmationError(null)
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fbfaff] px-6 py-12 text-[#241b35]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-18rem] h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-[#e9e1ff] opacity-60 blur-3xl"
      />

      <section className="relative w-full max-w-md rounded-3xl border border-[#eee9f6] bg-white/90 p-8 shadow-xl shadow-[#47306c]/[0.06] sm:p-10">
        <Link href="/" className="mb-8 inline-flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6d4bd1] text-lg font-bold text-white">
            o
          </span>
          <span className="text-lg font-semibold tracking-tight">offChat</span>
        </Link>

        <h1 className="text-3xl font-semibold tracking-tight text-[#2c2140]">
          Choose a new password
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#756987]">
          Use at least 8 characters for your new password.
        </p>

        {state.success ? (
          <p
            role="status"
            className="mt-8 rounded-xl bg-[#f0ebff] px-4 py-3 text-sm leading-6 text-[#514765]"
          >
            Your password has been updated. Redirecting you to log in...
          </p>
        ) : (
          <form
            action={formAction}
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
          >
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#514765]"
              >
                New password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => {
                  setPassword(event.currentTarget.value)
                  setConfirmationError(null)
                }}
                className="w-full rounded-xl border border-[#e4deee] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d70df] focus:ring-4 focus:ring-[#8d70df]/10"
              />
            </div>

            <div>
              <label
                htmlFor="password-confirmation"
                className="mb-2 block text-sm font-medium text-[#514765]"
              >
                Confirm new password
              </label>
              <input
                id="password-confirmation"
                name="password-confirmation"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmation}
                onChange={(event) => {
                  setConfirmation(event.currentTarget.value)
                  setConfirmationError(null)
                }}
                className="w-full rounded-xl border border-[#e4deee] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d70df] focus:ring-4 focus:ring-[#8d70df]/10"
              />
            </div>

            {(confirmationError || state.error) && (
              <p role="alert" className="text-sm text-red-700">
                {confirmationError ?? state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-[#6d4bd1] px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-[#6d4bd1]/20 transition-colors hover:bg-[#5d3ec0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? 'Updating password...' : 'Update password'}
            </button>
          </form>
        )}
      </section>
    </main>
  )
}
