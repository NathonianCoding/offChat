'use server'

import { randomUUID } from 'node:crypto'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

type CreateEventState = {
  error: string | null
}

export async function createEvent(
  _previousState: CreateEventState,
  formData: FormData,
): Promise<CreateEventState> {
  const titleValue = formData.get('title')
  const startValue = formData.get('event_start')
  const endValue = formData.get('event_end')
  const timezoneValue = formData.get('timezone')

  if (
    typeof titleValue !== 'string' ||
    typeof startValue !== 'string' ||
    typeof endValue !== 'string' ||
    typeof timezoneValue !== 'string'
  ) {
    return { error: 'Enter a title, start and end time, and timezone.' }
  }

  const title = titleValue.trim()
  const start = new Date(startValue)
  const end = new Date(endValue)

  if (!title || title.length > 200) {
    return { error: 'Enter an event title up to 200 characters long.' }
  }

  if (
    !startValue ||
    !endValue ||
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end <= start
  ) {
    return { error: 'Choose a valid end time after the start time.' }
  }

  let timezone: string
  try {
    timezone = new Intl.DateTimeFormat('en-US', {
      timeZone: timezoneValue,
    }).resolvedOptions().timeZone
  } catch {
    return { error: 'We could not determine your timezone. Please try again.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login')
  }

  try {
    const { error } = await supabase.from('events').insert({
      event_id: randomUUID(),
      title,
      event_start: start.toISOString(),
      event_end: end.toISOString(),
      created_by: user.id,
      timezone,
    })

    if (error) {
      console.error('Event creation failed:', {
        code: error.code,
      })
      return { error: 'We could not create your event. Please try again.' }
    }
  } catch (error) {
    console.error(
      'Event creation request failed:',
      error instanceof Error ? error.name : 'Unknown error',
    )
    return { error: 'We could not reach the event service. Please try again.' }
  }

  redirect('/dashboard')
}
