'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import EventCalendar, { type CalendarAvailability } from './event-calendar'
import EventHeader from './event-header'
import InviteParticipants from './invite-participants'
import EditEventModal from './edit-event-modal'
import SubmitAvailabilityModal from './submit-availability-modal'
import LeaveGroupModal from './leave-group-modal'
import {
  leaveEventGroup,
  submitAvailability,
  updateEventSchedule,
} from './actions'

type EventDetails = {
  event_id: string
  title: string
  event_start: string
  event_end: string
  timezone: string
}

type AcceptedMember = {
  userId: string
  username: string
  role: string
}

export default function EventPage({
  event,
  role,
  acceptedMembers,
  calendarNow,
  availability,
}: {
  event: EventDetails
  role: string
  acceptedMembers: AcceptedMember[]
  calendarNow: string
  availability: CalendarAvailability[]
}) {
  const router = useRouter()
  const [availabilityModalOpen, setAvailabilityModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [leaveModalOpen, setLeaveModalOpen] = useState(false)

  async function handleAvailabilitySubmit(start: string, end: string) {
    const result = await submitAvailability(event.event_id, start, end)
    if (!result.error) {
      setAvailabilityModalOpen(false)
      router.refresh()
    }
    return result
  }

  async function handleScheduleUpdate(start: string, end: string) {
    const result = await updateEventSchedule(event.event_id, start, end)
    if (!result.error) {
      setEditModalOpen(false)
      router.refresh()
    }
    return result
  }

  async function handleLeaveGroup() {
    const result = await leaveEventGroup(event.event_id)
    if (!result.error) {
      router.replace('/dashboard/events')
    }
    return result
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 sm:pb-14">
      <EventHeader
        event={event}
        isOrganiser={role === 'ORGANISER'}
        onEdit={() => setEditModalOpen(true)}
      />

      <section
        aria-labelledby="accepted-members-heading"
        className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <h2
          id="accepted-members-heading"
          className="text-sm font-semibold text-slate-800"
        >
          Members
        </h2>
        {acceptedMembers.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {acceptedMembers.map((member) => (
              <li
                key={member.userId}
                className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50/50 px-3 py-1.5 text-sm text-slate-800"
              >
                <span className="font-semibold">{member.username}</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-violet-700">
                  {member.role}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-600">
            No accepted members yet.
          </p>
        )}
      </section>

      {role === 'ORGANISER' && (
        <InviteParticipants eventId={event.event_id} />
      )}

      <section
        aria-labelledby="availability-heading"
        className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm sm:mt-9"
      >
        <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-violet-600">
              Plan together
            </p>
            <h2
              id="availability-heading"
              className="mt-1 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl"
            >
              Participant availability
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Compare everyone&apos;s available times in one place.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAvailabilityModalOpen(true)}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
          >
            <span aria-hidden="true" className="text-xl leading-none">+</span>
            Submit availability
          </button>
        </div>
        <EventCalendar
          availability={availability}
          calendarNow={calendarNow}
        />
      </section>

      {availabilityModalOpen && (
        <SubmitAvailabilityModal
          onClose={() => setAvailabilityModalOpen(false)}
          onSubmit={handleAvailabilitySubmit}
        />
      )}
      {editModalOpen && (
        <EditEventModal
          eventStart={event.event_start}
          eventEnd={event.event_end}
          onClose={() => setEditModalOpen(false)}
          onSubmit={handleScheduleUpdate}
        />
      )}
      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={() => setLeaveModalOpen(true)}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 shadow-sm transition hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
        >
          Leave group
        </button>
      </div>
      {leaveModalOpen && (
        <LeaveGroupModal
          onClose={() => setLeaveModalOpen(false)}
          onLeave={handleLeaveGroup}
        />
      )}
    </div>
  )
}
