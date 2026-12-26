'use client'

import { useCallback, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import type { CalendarApi, EventContentArg } from '@fullcalendar/core'

export type CalendarAvailability = {
  id: string
  userId: string
  username: string
  start: string
  end: string
}

const participantPalette = [
  '#6d28d9',
  '#be185d',
  '#0369a1',
  '#047857',
  '#b45309',
  '#4338ca',
  '#be123c',
  '#0e7490',
  '#4d7c0f',
  '#7e22ce',
  '#c2410c',
  '#0f766e',
]

function colorForUser(userId: string) {
  let hash = 0
  for (let index = 0; index < userId.length; index += 1) {
    hash = (hash * 31 + userId.charCodeAt(index)) >>> 0
  }
  return participantPalette[hash % participantPalette.length]
}

function AvailabilityEvent({ event, timeText }: EventContentArg) {
  return (
    <span className="block min-w-0 truncate" title={event.title}>
      {timeText ? (
        <span className="mr-1 font-semibold">{timeText}</span>
      ) : null}
      {event.title}
    </span>
  )
}

export default function EventCalendar({
  availability,
  calendarNow,
}: {
  availability: CalendarAvailability[]
  calendarNow: string
}) {
  const calendarRef = useRef<FullCalendar>(null)
  const getCalendarNow = useCallback(() => calendarNow, [calendarNow])
  const [view, setView] = useState<'dayGridMonth' | 'timeGridWeek'>(
    'dayGridMonth',
  )
  const [calendarTitle, setCalendarTitle] = useState('')

  function getCalendarApi(): CalendarApi | null {
    return calendarRef.current?.getApi() ?? null
  }

  return (
    <div className="p-3 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-3 sm:justify-start">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous date range"
              onClick={() => getCalendarApi()?.prev()}
              className="calendar-control"
            >
              <ChevronIcon direction="left" />
            </button>
            <button
              type="button"
              aria-label="Next date range"
              onClick={() => getCalendarApi()?.next()}
              className="calendar-control"
            >
              <ChevronIcon direction="right" />
            </button>
            <button
              type="button"
              onClick={() => getCalendarApi()?.today()}
              className="calendar-control ml-1 px-3 text-sm font-semibold"
            >
              Today
            </button>
          </div>
          <h3
            aria-live="polite"
            className="min-w-0 text-right text-lg font-bold text-slate-900 sm:ml-3 sm:text-left"
          >
            {calendarTitle}
          </h3>
        </div>

        <div
          role="group"
          aria-label="Calendar view"
          className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-50 p-1 sm:inline-flex"
        >
          <button
            type="button"
            aria-pressed={view === 'dayGridMonth'}
            onClick={() => {
              setView('dayGridMonth')
              getCalendarApi()?.changeView('dayGridMonth')
            }}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
              view === 'dayGridMonth'
                ? 'bg-white text-violet-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Month
          </button>
          <button
            type="button"
            aria-pressed={view === 'timeGridWeek'}
            onClick={() => {
              setView('timeGridWeek')
              getCalendarApi()?.changeView('timeGridWeek')
            }}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
              view === 'timeGridWeek'
                ? 'bg-white text-violet-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Week
          </button>
        </div>
      </div>

      {availability.length === 0 && (
        <p className="mb-4 rounded-xl bg-violet-50 px-4 py-3 text-sm text-violet-900">
          No availability has been submitted yet. Add your available times to
          get started.
        </p>
      )}

      <div className="event-calendar min-w-0">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin]}
          initialView="dayGridMonth"
          initialDate={calendarNow}
          now={getCalendarNow}
          headerToolbar={false}
          height="auto"
          dayMaxEvents={false}
          slotEventOverlap={false}
          eventOverlap
          events={availability.map((interval) => ({
            id: interval.id,
            title: interval.username,
            start: interval.start,
            end: interval.end,
            backgroundColor: colorForUser(interval.userId),
            borderColor: colorForUser(interval.userId),
            textColor: '#ffffff',
          }))}
          eventContent={AvailabilityEvent}
          datesSet={(dateInfo) => setCalendarTitle(dateInfo.view.title)}
        />
      </div>

      {availability.length > 0 && (
        <ul
          aria-label="Participants"
          className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-100 pt-4"
        >
          {[...new Map(
            availability.map((interval) => [
              interval.userId,
              { userId: interval.userId, username: interval.username },
            ]),
          ).values()].map((participant) => (
            <li
              key={participant.userId}
              className="inline-flex items-center gap-2 text-sm text-slate-700"
            >
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full"
                style={{ backgroundColor: colorForUser(participant.userId) }}
              />
              {participant.username}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      aria-hidden="true"
      className="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {direction === 'left' ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}
    </svg>
  )
}
