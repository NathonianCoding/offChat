'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import EventDialog from './events/[id]/event-dialog'
import { deleteAccount } from './actions'

export default function DeleteAccountButton() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) {
      return
    }

    setPending(true)
    setError(null)
    try {
      const result = await deleteAccount()
      if (result.error) {
        setError(result.error)
        return
      }

      router.replace('/login')
      router.refresh()
    } catch (caughtError) {
      console.error(
        'Account deletion request failed:',
        caughtError instanceof Error ? caughtError.name : 'Unknown error',
      )
      setError('We could not delete your account. Please try again.')
    } finally {
      setPending(false)
    }
  }

  function closeDialog() {
    if (!pending) {
      setIsOpen(false)
    }
  }

  return (
    <>
      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={() => {
            setError(null)
            setIsOpen(true)
          }}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 shadow-sm transition hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
        >
          Delete account
        </button>
      </div>

      {isOpen && (
        <EventDialog title="Delete your account?" onClose={closeDialog}>
          <p className="mb-5 text-sm leading-relaxed text-slate-600">
            This permanently deletes your OffChat account and associated data.
            This action cannot be undone.
          </p>
          {error && (
            <p role="alert" className="mb-4 text-sm font-medium text-rose-700">
              {error}
            </p>
          )}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"
          >
            <button
              type="button"
              disabled={pending}
              onClick={closeDialog}
              className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Keep my account
            </button>
            <button
              type="submit"
              disabled={pending}
              className="min-h-11 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-wait disabled:opacity-60"
            >
              {pending ? 'Deleting...' : 'Delete account'}
            </button>
          </form>
        </EventDialog>
      )}
    </>
  )
}
