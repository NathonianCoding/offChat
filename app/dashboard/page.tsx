import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { io } from 'next/cache'
import { Suspense } from 'react'
import DashboardLoading from './loading'
import DeleteAccountButton from './delete-account-button'

async function getCurrentTimestamp() {
  'use cache'
  return Date.now()
}

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

type EventSummary = {
  title: string
  event_start: string
}

export default function DashboardLayout() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AuthenticatedDashboardPage />
    </Suspense>
  )
}
async function AuthenticatedDashboardPage() {
  await io();
  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    console.log("1. Error fetching user:", userError);
    console.log("2. User data:", user);
    return (
      
      <DashboardError>
        We couldn&apos;t load your upcoming events. Please refresh the page.
      </DashboardError>
    )
  }

  const currentTimestamp = new Date(await getCurrentTimestamp()).toISOString()
  const [eventRolesResult, pendingInvitationsResult] = await Promise.all([
    supabase
      .from('event_role')
      .select('event_id, role, events!inner(title, event_start)')
      .eq('user_id', user.id)
      .eq('invitation_status', 'ACCEPTED')
      .gt('events.event_start', currentTimestamp),
    supabase
      .from('event_role')
      .select('event_id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('invitation_status', 'PENDING'),
  ])
  const { data: eventRoles, error } = eventRolesResult
  const { count: pendingInvitationCount, error: pendingInvitationsError } =
    pendingInvitationsResult

  if (error || pendingInvitationsError) {
    console.error('Dashboard event or invitation lookup failed:', {
      eventRolesCode: error?.code,
      pendingInvitationsCode: pendingInvitationsError?.code,
    })
    return (
      <DashboardError>
        We couldn&apos;t load your dashboard. Please try again later.
      </DashboardError>
    )
  }

  const upcomingEvents = (eventRoles ?? [])
    .flatMap((eventRole) => {
      const relatedEvents: EventSummary | EventSummary[] = eventRole.events
      const event = Array.isArray(relatedEvents)
        ? relatedEvents[0]
        : relatedEvents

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
    .sort(
      (first, second) =>
        new Date(first.start).getTime() - new Date(second.start).getTime(),
    )
    .slice(0, 5)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <section aria-labelledby="upcoming-events-heading">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
              Your schedule
            </p>
            <h2
              id="upcoming-events-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
            >
              Upcoming events
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/dashboard/create-event"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <span aria-hidden="true" className="text-lg leading-none">+</span>
            Create Event
          </Link>
        </div>
        </div>

        {upcomingEvents.length > 0 ? (
          <ul
            aria-label="Upcoming events"
            className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0"
          >
            {upcomingEvents.map((event) => (
              <li
                key={event.id}
                className="w-[min(82vw,22rem)] shrink-0 snap-start"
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
            No upcoming events
          </p>
        )}
      </section>

      <nav
        aria-label="Dashboard navigation"
        className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2"
      >
        <NavigationCard
          href="/dashboard/events"
          title="My Events"
          description="Browse all events you organise or participate in."
          symbol="↗"
        />
        <NavigationCard
          href="/dashboard/invitations"
          title="Invitations"
          description="View invitations to join events."
          symbol="✉"
          count={pendingInvitationCount ?? 0}
        />
      </nav>
      <DeleteAccountButton />
    </div>
  )
}

function NavigationCard({
  href,
  title,
  description,
  symbol,
  count,
}: {
  href: string
  title: string
  description: string
  symbol: string
  count?: number
}) {
  return (
    <Link
      href={href}
      className="group flex min-h-32 items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:p-6"
    >
      <span>
        <span className="block text-lg font-semibold text-slate-950 group-hover:text-indigo-800">
          {title}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-slate-600">
          {description}
        </span>
      </span>
      <span className="relative flex size-11 shrink-0 items-center justify-center">
        <span
          aria-hidden="true"
          className="flex size-11 items-center justify-center rounded-full bg-slate-100 text-lg text-slate-700 transition group-hover:bg-indigo-50 group-hover:text-indigo-700"
        >
          {symbol}
        </span>
        {count !== undefined && count > 0 && (
          <>
            <span
              aria-hidden="true"
              className="absolute -right-1.5 -top-1.5 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold leading-none text-white ring-2 ring-white"
            >
              {count}
            </span>
            <span className="sr-only">{count} pending invitations</span>
          </>
        )}
      </span>
    </Link>
  )
}

function DashboardError({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <section
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-8 text-center text-rose-900"
      >
        <h2 className="text-lg font-semibold">Events unavailable</h2>
        <p className="mt-2 text-sm">{children}</p>
      </section>
    </div>
  )
}