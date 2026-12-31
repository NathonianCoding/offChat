'use client'

import { useState, type FormEvent } from 'react'
import EventDialog from './event-dialog'

type ActionResult = { error: string | null }

export default function LeaveGroupModal({
  onClose,
  onLeave,
}: {
  onClose: () => void
  onLeave: () => Promise<ActionResult>
}) {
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
      const result = await onLeave()
      setError(result.error)
    } catch (caughtError) {
      console.error(
        'Leaving event request failed:',
        caughtError instanceof Error ? caughtError.name : 'Unknown error',
      )
      setError('We could not remove you from this event. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <EventDialog
      title="Leave this group?"
      onClose={() => {
        if (!pending) {
          onClose()
        }
      }}
    >
      <p className="mb-5 text-sm leading-relaxed text-slate-600">
        You&apos;ll lose access to this event and its group details. You can
        only rejoin if the organiser invites you again.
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
          onClick={onClose}
          className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Stay in group
        </button>
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? 'Leaving...' : 'Leave group'}
        </button>
      </form>
    </EventDialog>
  )
}
