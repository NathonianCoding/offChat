import SignupForm from './signup-form'

type SignupPageProps = {
  searchParams: Promise<{
    confirmed?: string
    error?: string
  }>
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = await searchParams
  const notice =
    params.confirmed === '1'
      ? 'Your email is confirmed. Your account is ready.'
      : params.error === 'confirmation'
        ? 'We could not confirm your email. Try opening the latest confirmation link.'
        : null

  return <SignupForm notice={notice} />
}
