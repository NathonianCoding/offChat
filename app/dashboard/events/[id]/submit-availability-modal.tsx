'use client'

import { useState, type FormEvent } from 'react'
import EventDialog, { DateTimeInput } from './event-dialog'

type ActionResult = { error: string | null }

export default function SubmitAvailabilityModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void
  onSubmit: (start: string, end: string) => Promise<ActionResult>
}) {
  const [startDate, setStartDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endDate, setEndDate] = useState('')
  const [endTime, setEndTime] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const start = new Date(`${startDate}T${startTime}`)
    const end = new Date(`${endDate}T${endTime}`)
    if (
      !startDate ||
      !startTime ||
      !endDate ||
      !endTime ||
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      setError('Choose an end time after the start time.')
      return
    }

    setPending(true)
    setError(null)
    const result = await onSubmit(start.toISOString(), end.toISOString())
    setError(result.error)
    setPending(false)
  }

  return (
    <EventDialog title="Submit availability" onClose={onClose}>
      <p className="mb-5 text-sm leading-relaxed text-slate-600">
        Add a time when you&apos;re available for this event.
      </p>
      <form onSubmit={handleSubmit} className="space-y-5">
        <fieldset className="space-y-3">
          <legend className="mb-2 text-sm font-semibold text-slate-900">
            Starts
          </legend>
          <div className="grid grid-cols-2 gap-3">
            <DateTimeInput
              id="availability-start-date"
              label="Date"
              type="date"
              value={startDate}
              onChange={setStartDate}
            />
            <DateTimeInput
              id="availability-start-time"
              label="Time"
              type="time"
              value={startTime}
              onChange={setStartTime}
            />
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="mb-2 text-sm font-semibold text-slate-900">
            Ends
          </legend>
          <div className="grid grid-cols-2 gap-3">
            <DateTimeInput
              id="availability-end-date"
              label="Date"
              type="date"
              value={endDate}
              onChange={setEndDate}
            />
            <DateTimeInput
              id="availability-end-time"
              label="Time"
              type="time"
              value={endTime}
              onChange={setEndTime}
            />
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="text-sm text-rose-700">
            {error}
          </p>
        )}
        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="min-h-11 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-wait disabled:opacity-60"
          >
            {pending ? 'Submitting...' : 'Submit availability'}
          </button>
        </div>
      </form>
    </EventDialog>
  )
}
