import Link from 'next/link'
import { redirect } from 'next/navigation'
import { io } from 'next/cache'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'

type EventSummary = {
  title: string
  event_start: string
}

type EventRole = {
  event_id: string
  role: string
  events: EventSummary | EventSummary[]
}

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export default function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string | string[] }>
}) {
  return (
    <Suspense fallback={<EventsPageLoading />}>
      <EventsContent searchParams={searchParams} />
    </Suspense>
  )
}

async function EventsContent({
  searchParams,
}: {
  searchParams: Promise<{ search?: string | string[] }>
}) {
  await io()
  const params = await searchParams
  const search = (Array.isArray(params.search) ? params.search[0] : params.search)?.trim() ?? ''
  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login')
  }

  const { data: eventRoles, error } = await supabase
    .from('event_role')
    .select('event_id, role, events!inner(title, event_start)')
    .eq('user_id', user.id)
    .eq('invitation_status', 'ACCEPTED')

  if (error) {
    console.error('Event list lookup failed:', { code: error.code })
    throw new Error('We could not load your events.')
  }

  const events = ((eventRoles ?? []) as EventRole[])
    .flatMap((eventRole) => {
      const event = Array.isArray(eventRole.events)
        ? eventRole.events[0]
        : eventRole.events

      return event
        ? [
            {
              id: eventRole.event_id,
              title: event.title,
              start: event.event_start,
              role:
                eventRole.role === 'ORGANISER' ? 'Organiser' : 'Participant',
            },
          ]
        : []
    })
    .filter((event) => event.title.toLocaleLowerCase().includes(search.toLocaleLowerCase()))
    .sort(
      (first, second) =>
        new Date(second.start).getTime() - new Date(first.start).getTime(),
    )

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <section aria-labelledby="events-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
              Your plans
            </p>
            <h2
              id="events-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
            >
              My Events
            </h2>
          </div>
          <Link
            href="/dashboard/create-event"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <span aria-hidden="true" className="text-lg leading-none">+</span>
            Create Event
          </Link>
        </div>

        <form
          action="/dashboard/events"
          method="get"
          role="search"
          className="mb-6 flex flex-wrap gap-3"
        >
          <label htmlFor="event-search" className="sr-only">
            Search events by title
          </label>
          <input
            id="event-search"
            name="search"
            type="search"
            defaultValue={search}
            placeholder="Search events by title"
            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-indigo-500 focus:outline-2 focus:outline-offset-2 focus:outline-indigo-600"
          />
          <button
            type="submit"
            className="rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Search
          </button>
        </form>

        {events.length > 0 ? (
          <ul
            aria-label="Events"
            className="flex flex-wrap gap-4"
          >
            {events.map((event) => (
              <li
                key={event.id}
                className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]"
              >
                <Link
                  href={`/dashboard/events/${event.id}`}
                  className="group flex h-full min-h-48 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  <div>
                    <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {event.role}
                    </span>
                    <h3 className="mt-4 text-lg font-semibold leading-snug text-slate-950 group-hover:text-indigo-800">
                      {event.title}
                    </h3>
                  </div>
                  <time
                    dateTime={event.start}
                    className="mt-5 text-sm text-slate-600"
                  >
                    {dateTimeFormatter.format(new Date(event.start))}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center text-slate-600">
            {search
              ? `No events found with a title matching "${search}".`
              : 'No events yet.'}
          </p>
        )}
      </section>
    </div>
  )
}

function EventsPageLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <section aria-labelledby="events-heading" aria-busy="true">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
              Your plans
            </p>
            <h2
              id="events-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
            >
              My Events
            </h2>
          </div>
          <div className="h-10 w-32 animate-pulse rounded-xl bg-slate-100" />
        </div>
        <div className="mb-6 flex animate-pulse gap-3">
          <div className="h-11 flex-1 rounded-xl bg-slate-100" />
          <div className="h-11 w-20 rounded-xl bg-indigo-100" />
        </div>
        <ul aria-label="Loading events" className="flex flex-wrap gap-4">
          {[0, 1, 2].map((item) => (
            <li
              key={item}
              className="h-48 w-full animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]"
            >
              <div className="h-6 w-24 rounded-full bg-indigo-50" />
              <div className="mt-4 h-6 w-2/3 rounded bg-slate-100" />
              <div className="mt-8 h-4 w-1/2 rounded bg-slate-100" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}