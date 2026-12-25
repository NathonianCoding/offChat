'use client'

import { useActionState, useState, useSyncExternalStore } from 'react'
import { createEvent } from './actions'

const initialState = { error: null as string | null }

function subscribeToTimezone() {
  return () => {}
}

function getBrowserTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}

function getServerTimezone() {
  return ''
}

function toUtcTimestamp(localDateTime: string) {
  const timestamp = new Date(localDateTime)
  return Number.isNaN(timestamp.getTime()) ? '' : timestamp.toISOString()
}

export default function CreateEventForm() {
  const [state, formAction, pending] = useActionState(
    createEvent,
    initialState,
  )
  const timezone = useSyncExternalStore(
    subscribeToTimezone,
    getBrowserTimezone,
    getServerTimezone,
  )
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label
          htmlFor="title"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Event title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          maxLength={200}
          required
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
        />
      </div>

      <div>
        <label
          htmlFor="event-start-local"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Start date and time
        </label>
        <input
          id="event-start-local"
          type="datetime-local"
          required
          value={start}
          onChange={(event) => setStart(event.currentTarget.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
        />
        <input
          type="hidden"
          name="event_start"
          value={toUtcTimestamp(start)}
        />
      </div>

      <div>
        <label
          htmlFor="event-end-local"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          End date and time
        </label>
        <input
          id="event-end-local"
          type="datetime-local"
          required
          value={end}
          onChange={(event) => setEnd(event.currentTarget.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
        />
        <input type="hidden" name="event_end" value={toUtcTimestamp(end)} />
      </div>

      <input type="hidden" name="timezone" value={timezone} />
      <p className="text-sm text-slate-600">
        Times are shown in your timezone
        {timezone ? ` (${timezone})` : ' (detecting...)'}.
      </p>

      {state.error && (
        <p role="alert" className="text-sm text-rose-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || !timezone}
        className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? 'Creating event...' : 'Create event'}
      </button>
    </form>
  )
}
