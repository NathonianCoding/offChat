import { Suspense } from 'react'
import SignupForm from './signup-form'

type SignupPageProps = {
  searchParams: Promise<{
    confirmed?: string
    error?: string
  }>
}

export default function SignupPage({ searchParams }: SignupPageProps) {
  return (
    <SignupForm
      notice={
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="mt-6 min-h-[3.5rem] rounded-xl bg-[#f2effa]"
            />
          }
        >
          <SignupNotice searchParams={searchParams} />
        </Suspense>
      }
    />
  )
}

async function SignupNotice({ searchParams }: SignupPageProps) {
  const params = await searchParams
  const notice =
    params.confirmed === '1'
      ? 'Your email is confirmed. Your account is ready.'
      : params.error === 'confirmation'
        ? 'We could not confirm your email. Try opening the latest confirmation link.'
        : null

  return notice ? (
    <p
      role="status"
      className="mt-6 rounded-xl bg-[#f2effa] px-4 py-3 text-sm text-[#514765]"
    >
      {notice}
    </p>
  ) : null
}
