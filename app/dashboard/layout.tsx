import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SignOutButton from './sign-out-button'
import Link from 'next/link'
import { io } from 'next/cache'
import { Suspense } from 'react'
import DashboardLoading from './loading'


export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AuthenticatedDashboardLayout>{children}</AuthenticatedDashboardLayout>
    </Suspense>
  )
}

async function AuthenticatedDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await io();
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  return (
    <>
      <header className="mb-8 flex flex-wrap items-center justify-around">
        <div>
          <Link
            href="/dashboard"
            aria-label="Dashboard home"
            className="rounded-full text-indigo-700 transition hover:bg-indigo-50 hover:text-indigo-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <svg
              aria-hidden="true"
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m3 10 9-7 9 7" />
              <path d="M5 9v12h14V9" />
              <path d="M9 21v-7h6v7" />
            </svg>
          </Link>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-700 via-purple-600 to-fuchsia-500">
          Hi, {user.user_metadata.username}!
        </h1>
        <SignOutButton />
      </header>

      <main>{children}</main>
    </>
  )
}