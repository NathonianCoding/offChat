'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

type ActionResult = { error: string | null }

async function getEventRole(
  supabase: Awaited<ReturnType<typeof createClient>>,
  eventId: string,
  userId: string,
) {
  const { data: role, error } = await supabase
    .from('event_role')
    .select('role')
    .eq('event_id', eventId)
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    console.error('Event role authorization failed:', { code: error.code })
    return { supabase, role: null, error: 'We could not verify your event access.' }
  }

  return { supabase, role, error: null }
}

function parseInterval(startValue: unknown, endValue: unknown) {
  if (typeof startValue !== 'string' || typeof endValue !== 'string') {
    return null
  }

  const start = new Date(startValue)
  const end = new Date(endValue)

  if (
    !startValue ||
    !endValue ||
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end <= start
  ) {
    return null
  }

  return { start, end }
}

export async function submitAvailability(
  eventId: string,
  startValue: string,
  endValue: string,
): Promise<ActionResult> {
  if (typeof eventId !== 'string' || !eventId) {
    return { error: 'This event could not be found.' }
  }

  const interval = parseInterval(startValue, endValue)
  if (!interval) {
    return { error: 'Choose an end time after the start time.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return { error: 'Please sign in again to submit availability.' }
  }

  const access = await getEventRole(supabase, eventId, user.id)
  if (access.error || !access.role) {
    return { error: access.error ?? 'You do not have access to this event.' }
  }

  const { error } = await access.supabase.from('event_availability').insert({
    event_id: eventId,
    user_id: user.id,
    start_time: interval.start.toISOString(),
    end_time: interval.end.toISOString(),
  })

  if (error) {
    console.error('Availability submission failed:', { code: error.code })
    return { error: 'We could not submit your availability. Please try again.' }
  }

  revalidatePath(`/dashboard/events/${eventId}`)
  return { error: null }
}

export async function updateEventSchedule(
  eventId: string,
  startValue: string,
  endValue: string,
): Promise<ActionResult> {
  if (typeof eventId !== 'string' || !eventId) {
    return { error: 'This event could not be found.' }
  }

  const interval = parseInterval(startValue, endValue)
  if (!interval) {
    return { error: 'Choose an end time after the start time.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return { error: 'Please sign in again to edit this event.' }
  }

  const access = await getEventRole(supabase, eventId, user.id)
  if (access.error || !access.role) {
    return { error: access.error ?? 'You do not have access to this event.' }
  }

  if (access.role.role !== 'ORGANISER') {
    return { error: 'Only the organiser can change the event time.' }
  }

  const { data: updatedEvent, error } = await supabase
    .from('events')
    .update({
      event_start: interval.start.toISOString(),
      event_end: interval.end.toISOString(),
    })
    .eq('event_id', eventId)
    .select('event_id')
    .maybeSingle()

  if (error || !updatedEvent) {
    console.error('Event schedule update failed:', { code: error?.code })
    return { error: 'We could not update the event time. Please try again.' }
  }

  revalidatePath(`/dashboard/events/${eventId}`)
  revalidatePath('/dashboard')
  return { error: null }
}
