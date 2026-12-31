import { notFound, redirect } from 'next/navigation'
import { io } from 'next/cache'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import EventPage from './event-page'

async function getCurrentTimestamp() {
  'use cache'
  return Date.now()
}

type EventRow = {
  event_id: string
  title: string
  event_start: string
  event_end: string
  timezone: string
}

type AvailabilityRow = {
  availability_id: string
  user_id: string
  start_time: string
  end_time: string
}

type AcceptedMember = {
  user_id: string
  role: 'ORGANISER' | 'PARTICIPANT'
  attending_event: boolean | null
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<EventPageLoading />}>
      <EventDetailContent params={params} />
    </Suspense>
  )
}

async function EventDetailContent({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await io()
  const { id } = await params
  const calendarNow = new Date(await getCurrentTimestamp()).toISOString()
  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login')
  }

  const { data: role, error: roleError } = await supabase
    .from('event_role')
    .select('role, invitation_status, attending_event')
    .eq('event_id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (roleError) {
    console.error('Event role lookup failed:', { code: roleError.code })
    throw new Error('We could not load this event.')
  }

  if (!role) {
    notFound()
  }

  const { data: event, error: eventError } = await supabase
    .from('events')
    .select('event_id, title, event_start, event_end, timezone')
    .eq('event_id', id)
    .maybeSingle()

  if (eventError) {
    console.error('Event lookup failed:', { code: eventError.code })
    throw new Error('We could not load this event.')
  }

  if (!event) {
    notFound()
  }

  const eventDetails = event as EventRow
  const { data: acceptedRoles, error: acceptedRolesError } = await supabase
    .from('event_role')
    .select('user_id, role, attending_event')
    .eq('event_id', id)
    .eq('invitation_status', 'ACCEPTED')

  if (acceptedRolesError) {
    console.error('Accepted event members lookup failed:', {
      code: acceptedRolesError.code,
    })
    throw new Error('We could not load accepted event members.')
  }

  const acceptedMemberRows = (acceptedRoles ?? []) as AcceptedMember[]
  const acceptedMemberIds = acceptedMemberRows.map((member) => member.user_id)
  const acceptedMembers: {
    userId: string
    username: string
    role: string
    attendingEvent: boolean | null
  }[] = []

  if (acceptedMemberIds.length > 0) {
    const { data: memberProfiles, error: memberProfilesError } = await supabase
      .from('profiles')
      .select('user_id, username')
      .in('user_id', acceptedMemberIds)

    if (memberProfilesError) {
      console.error('Accepted member profile lookup failed:', {
        code: memberProfilesError.code,
      })
      throw new Error('We could not load accepted event members.')
    }

    const usernamesById = new Map(
      (memberProfiles ?? []).map((profile) => [
        profile.user_id,
        profile.username,
      ]),
    )
    for (const member of acceptedMemberRows) {
      const username = usernamesById.get(member.user_id)
      if (username) {
        acceptedMembers.push({
          userId: member.user_id,
          username,
          role: member.role,
          attendingEvent: member.attending_event,
        })
      }
    }
  }

  const { data: availability, error: availabilityError } = await supabase
    .from('event_availability')
    .select('availability_id, user_id, start_time, end_time')
    .eq('event_id', id)
    .order('start_time', { ascending: true })

  if (availabilityError) {
    console.error('Availability lookup failed:', {
      code: availabilityError.code,
    })
    throw new Error('We could not load event availability.')
  }

  const availabilityRows = (availability ?? []) as AvailabilityRow[]
  const participantIds = [
    ...new Set(availabilityRows.map((interval) => interval.user_id)),
  ]
  const profilesById = new Map<string, string>()

  if (participantIds.length > 0) {
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('user_id, username')
      .in('user_id', participantIds)

    if (profilesError) {
      console.error('Availability profile lookup failed:', {
        code: profilesError.code,
      })
      throw new Error('We could not load event participants.')
    }

    for (const profile of profiles ?? []) {
      profilesById.set(profile.user_id, profile.username)
    }
  }

  return (
    <EventPage
      event={eventDetails}
      role={role.role}
      canRespondToAttendance={role.invitation_status === 'ACCEPTED'}
      attendingEvent={role.attending_event}
      acceptedMembers={acceptedMembers}
      calendarNow={calendarNow}
      availability={availabilityRows.map((interval) => ({
        id: interval.availability_id,
        userId: interval.user_id,
        username: profilesById.get(interval.user_id) ?? 'Participant',
        start: interval.start_time,
        end: interval.end_time,
      }))}
    />
  )
}

function EventPageLoading() {
  return (
    <div
      role="status"
      aria-label="Loading event"
      className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 sm:pb-14"
    >
      <span className="sr-only">Loading event details</span>
      <div aria-hidden="true" className="animate-pulse">
        <div className="rounded-3xl bg-gradient-to-br from-violet-700 via-purple-700 to-fuchsia-700 p-5 shadow-lg sm:p-8">
          <div className="h-4 w-28 rounded bg-white/25" />
          <div className="mt-4 h-10 w-2/3 rounded-lg bg-white/25" />
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="h-24 rounded-2xl bg-white/15" />
            <div className="h-24 rounded-2xl bg-white/15" />
          </div>
        </div>
        <div className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="h-3 w-24 rounded bg-slate-200" />
              <div className="mt-2 h-6 w-52 rounded bg-slate-200" />
            </div>
            <div className="h-11 w-48 rounded-xl bg-violet-100" />
          </div>
          <div className="grid grid-cols-7 gap-px pt-5">
            {Array.from({ length: 35 }, (_, index) => (
              <div
                key={index}
                className="h-16 rounded border border-slate-100 bg-slate-50 sm:h-24"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}