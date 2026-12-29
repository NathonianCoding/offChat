'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { signIn } from './actions'

const initialState = {
  error: null,
}

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState)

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
          Welcome back
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#756987]">
          Log in to continue making plans together.
        </p>

        <form action={formAction} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-[#514765]"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="w-full rounded-xl border border-[#e4deee] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d70df] focus:ring-4 focus:ring-[#8d70df]/10"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-[#514765]"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="w-full rounded-xl border border-[#e4deee] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8d70df] focus:ring-4 focus:ring-[#8d70df]/10"
            />
          </div>

          <div className="-mt-2 flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-[#6042ba] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {state.error && (
            <p role="alert" className="text-sm text-red-700">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-[#6d4bd1] px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-[#6d4bd1]/20 transition-colors hover:bg-[#5d3ec0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#756987]">
          Don&apos;t have an account?{' '}
          <Link
            href="/signup"
            className="font-medium text-[#6042ba] hover:underline"
          >
            Sign up
          </Link>
        </p>
      </section>
    </main>
  )
}