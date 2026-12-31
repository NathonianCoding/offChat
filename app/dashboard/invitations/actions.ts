'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

type InvitationStatus = 'ACCEPTED' | 'REJECTED'

export async function respondToInvitation(
  eventId: string,
  status: InvitationStatus,
) {
  if (!eventId || (status !== 'ACCEPTED' && status !== 'REJECTED')) {
    throw new Error('This invitation response is invalid.')
  }

  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login')
  }

  const { data: updatedInvitation, error } = await supabase
    .from('event_role')
    .update({ invitation_status: status })
    .eq('event_id', eventId)
    .eq('user_id', user.id)
    .eq('invitation_status', 'PENDING')
    .select('event_id')
    .maybeSingle()

  if (error) {
    console.error('Invitation response failed:', { code: error.code })
    throw new Error('We could not update this invitation.')
  }
  console.log(updatedInvitation);
  if (!updatedInvitation) {
    throw new Error('This invitation is no longer pending.')
  }

  revalidatePath('/dashboard/invitations')
  revalidatePath('/dashboard')
  redirect('/dashboard/invitations')
}
