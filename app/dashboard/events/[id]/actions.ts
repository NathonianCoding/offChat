'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

type ActionResult = { error: string | null }
type InviteCandidate = { userId: string; username: string }
type EventRole = 'ORGANISER' | 'PARTICIPANT'

async function getOrganiserAccess(eventId: string) {
  if (!eventId) {
    return { supabase: null, userId: null, error: 'This event could not be found.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return {
      supabase: null,
      userId: null,
      error: 'Please sign in again to manage event invitations.',
    }
  }

  const access = await getEventRole(supabase, eventId, user.id)
  if (access.error) {
    return { supabase: null, userId: null, error: access.error }
  }

  if (!access.role || access.role.role !== 'ORGANISER') {
    return {
      supabase: null,
      userId: null,
      error: 'Only the event organiser can invite participants.',
    }
  }

  return { supabase, userId: user.id, error: null }
}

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

export async function searchInviteCandidates(
  eventId: string,
  searchTerm: string,
): Promise<{ candidates: InviteCandidate[]; error: string | null }> {
  if (
    typeof eventId !== 'string' ||
    !eventId ||
    typeof searchTerm !== 'string'
  ) {
    return { candidates: [], error: 'Enter a username to search.' }
  }

  const query = searchTerm.trim()
  if (query.length < 2) {
    return { candidates: [], error: null }
  }

  if (query.length > 64) {
    return { candidates: [], error: 'Search usernames up to 64 characters.' }
  }

  const access = await getOrganiserAccess(eventId)
  if (access.error || !access.supabase || !access.userId) {
    return {
      candidates: [],
      error: access.error ?? 'We could not verify your event access.',
    }
  }

  const { data: eventRoles, error: eventRolesError } = await access.supabase
    .from('event_role')
    .select('user_id')
    .eq('event_id', eventId)

  if (eventRolesError) {
    console.error('Existing event participants lookup failed:', {
      code: eventRolesError.code,
    })
    return {
      candidates: [],
      error: 'We could not check existing event participants.',
    }
  }

  const existingUserIds = (eventRoles ?? []).map(
    (eventRole) => eventRole.user_id,
  )
  let profileQuery = access.supabase
    .from('profiles')
    .select('user_id, username')
    .ilike('username', `%${query}%`)

  if (existingUserIds.length > 0) {
    profileQuery = profileQuery.not(
      'user_id',
      'in',
      `(${existingUserIds.join(',')})`,
    )
  }

  const { data: profiles, error: profilesError } = await profileQuery
    .order('username', { ascending: true })
    .limit(5)

  if (profilesError) {
    console.error('Invite candidate search failed:', {
      code: profilesError.code,
    })
    return {
      candidates: [],
      error: 'We could not search usernames. Please try again.',
    }
  }

  return {
    candidates: (profiles ?? []).map((profile) => ({
      userId: profile.user_id,
      username: profile.username,
    })),
    error: null,
  }
}

export async function inviteEventParticipant(
  eventId: string,
  invitedUserId: string,
  role: EventRole,
): Promise<{ invited: InviteCandidate | null; error: string | null }> {
  if (
    typeof eventId !== 'string' ||
    !eventId ||
    typeof invitedUserId !== 'string' ||
    !invitedUserId ||
    (role !== 'ORGANISER' && role !== 'PARTICIPANT')
  ) {
    return { invited: null, error: 'Choose a valid user and role to invite.' }
  }

  const access = await getOrganiserAccess(eventId)
  if (access.error || !access.supabase || !access.userId) {
    return {
      invited: null,
      error: access.error ?? 'We could not verify your event access.',
    }
  }

  const { data: profile, error: profileError } = await access.supabase
    .from('profiles')
    .select('user_id, username')
    .eq('user_id', invitedUserId)
    .maybeSingle()

  if (profileError) {
    console.error('Invite profile lookup failed:', { code: profileError.code })
    return {
      invited: null,
      error: 'We could not verify this user. Please try again.',
    }
  }

  if (!profile) {
    return { invited: null, error: 'This user could not be found.' }
  }

  const { data: existingRole, error: existingRoleError } = await access.supabase
    .from('event_role')
    .select('user_id')
    .eq('event_id', eventId)
    .eq('user_id', invitedUserId)
    .maybeSingle()

  if (existingRoleError) {
    console.error('Duplicate invitation check failed:', {
      code: existingRoleError.code,
    })
    return {
      invited: null,
      error: 'We could not verify this invitation. Please try again.',
    }
  }

  if (existingRole) {
    return {
      invited: null,
      error: 'This user is already a participant or has an invitation.',
    }
  }

  const { error: insertError } = await access.supabase
    .from('event_role')
    .insert({
      event_id: eventId,
      user_id: invitedUserId,
      role,
      invitation_status: 'PENDING',
      attending_event: null,
    })

  if (insertError) {
    if (insertError.code === '23505') {
      return {
        invited: null,
        error: 'This user is already a participant or has an invitation.',
      }
    }

    console.error('Event invitation creation failed:', {
      code: insertError.code,
    })
    return {
      invited: null,
      error: 'We could not create this invitation. Please try again.',
    }
  }

  return {
    invited: { userId: profile.user_id, username: profile.username },
    error: null,
  }
}

export async function leaveEventGroup(
  eventId: string,
): Promise<ActionResult> {
  if (typeof eventId !== 'string' || !eventId) {
    return { error: 'This event could not be found.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return { error: 'Please sign in again to leave this event.' }
  }

  const { data: deletedRole, error } = await supabase
    .from('event_role')
    .delete()
    .eq('event_id', eventId)
    .eq('user_id', user.id)
    .select('event_id')
    .maybeSingle()
  console.log(error);
  if (error) {
    console.error('Leaving event failed:', { code: error.code })
    return { error: 'We could not remove you from this event. Please try again.' }
  }

  if (!deletedRole) {
    return { error: 'You are no longer a member of this event.' }
  }

  revalidatePath(`/dashboard/events/${eventId}`)
  revalidatePath('/dashboard/events')
  revalidatePath('/dashboard')
  return { error: null }
}

export async function setEventAttendance(
  eventId: string,
  attending: boolean | null,
): Promise<ActionResult> {
  if (
    typeof eventId !== 'string' ||
    !eventId ||
    (attending !== null && typeof attending !== 'boolean')
  ) {
    return { error: 'This attendance response is invalid.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return { error: 'Please sign in again to update your attendance.' }
  }

  const { data: updatedRole, error } = await supabase
    .from('event_role')
    .update({ attending_event: attending })
    .eq('event_id', eventId)
    .eq('user_id', user.id)
    .eq('invitation_status', 'ACCEPTED')
    .select('event_id')
    .maybeSingle()

  if (error) {
    console.error('Event attendance update failed:', { code: error.code })
    return { error: 'We could not update your attendance. Please try again.' }
  }

  if (!updatedRole) {
    return { error: 'You can only respond to an accepted event invitation.' }
  }

  revalidatePath(`/dashboard/events/${eventId}`)
  return { error: null }
}
