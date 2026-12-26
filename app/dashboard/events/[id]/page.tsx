import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import EventPage from './event-page'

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

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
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
    .select('role')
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