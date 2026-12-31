import { redirect } from 'next/navigation'
import { io } from 'next/cache'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { respondToInvitation } from './actions'

type InvitationRow = {
  event_id: string
  role: string
  events: { title: string } | { title: string }[]
}

export default function InvitationsPage() {
  return (
    <Suspense fallback={<InvitationsLoading />}>
      <InvitationsContent />
    </Suspense>
  )
}

async function InvitationsContent() {
  await io()
  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login')
  }

  const { data: invitationRows, error } = await supabase
    .from('event_role')
    .select('event_id, role, events!inner(title)')
    .eq('user_id', user.id)
    .eq('invitation_status', 'PENDING')

  if (error) {
    console.error('Pending invitations lookup failed:', { code: error.code })
    throw new Error('We could not load your invitations.')
  }

  const invitations = ((invitationRows ?? []) as InvitationRow[]).flatMap(
    (invitation) => {
      const event = Array.isArray(invitation.events)
        ? invitation.events[0]
        : invitation.events

      return event
        ? [{ eventId: invitation.event_id, title: event.title, role: invitation.role }]
        : []
    },
  )

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <section aria-labelledby="invitations-heading">
        <div className="mb-6 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Your events
          </p>
          <h2
            id="invitations-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Invitations
          </h2>
        </div>

        {invitations.length > 0 ? (
          <ul aria-label="Pending invitations" className="space-y-3">
            {invitations.map((invitation) => (
              <li
                key={invitation.eventId}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-slate-950">
                    {invitation.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Role: {invitation.role}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <form
                    action={respondToInvitation.bind(
                      null,
                      invitation.eventId,
                      'ACCEPTED',
                    )}
                  >
                    <button
                      type="submit"
                      aria-label={`Accept invitation to ${invitation.title}`}
                      className="inline-flex size-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    >
                      <svg
                        aria-hidden="true"
                        className="size-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m5 12 4 4L19 6" />
                      </svg>
                    </button>
                  </form>
                  <form
                    action={respondToInvitation.bind(
                      null,
                      invitation.eventId,
                      'REJECTED',
                    )}
                  >
                    <button
                      type="submit"
                      aria-label={`Reject invitation to ${invitation.title}`}
                      className="inline-flex size-11 items-center justify-center rounded-xl border border-rose-200 bg-white text-rose-700 shadow-sm transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                    >
                      <svg
                        aria-hidden="true"
                        className="size-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      >
                        <path d="m6 6 12 12M18 6 6 18" />
                      </svg>
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center text-slate-600">
            You have no pending invitations.
          </p>
        )}
      </section>
    </div>
  )
}

function InvitationsLoading() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <section
        aria-labelledby="invitations-heading"
        aria-busy="true"
        className="animate-pulse"
      >
        <div className="mb-6 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Your events
          </p>
          <h2
            id="invitations-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Invitations
          </h2>
        </div>
        <ul aria-label="Loading invitations" className="space-y-3">
          {[0, 1].map((item) => (
            <li
              key={item}
              className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:px-5"
            >
              <div className="min-w-0 flex-1">
                <div className="h-5 w-2/3 rounded bg-slate-200" />
                <div className="mt-2 h-4 w-24 rounded bg-slate-100" />
              </div>
              <div className="flex gap-2">
                <div className="size-11 rounded-xl bg-emerald-100" />
                <div className="size-11 rounded-xl bg-rose-100" />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}