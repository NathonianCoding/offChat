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
  setEventAttendance,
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
  attendingEvent: boolean | null
}

type AttendanceFilter = 'ALL' | 'GOING' | 'NOT_GOING'

export default function EventPage({
  event,
  role,
  canRespondToAttendance,
  attendingEvent,
  acceptedMembers,
  calendarNow,
  availability,
}: {
  event: EventDetails
  role: string
  canRespondToAttendance: boolean
  attendingEvent: boolean | null
  acceptedMembers: AcceptedMember[]
  calendarNow: string
  availability: CalendarAvailability[]
}) {
  const router = useRouter()
  const [availabilityModalOpen, setAvailabilityModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [leaveModalOpen, setLeaveModalOpen] = useState(false)
  const [memberFilter, setMemberFilter] = useState<AttendanceFilter>('ALL')
  const [myAttendance, setMyAttendance] = useState(attendingEvent)
  const [attendancePending, setAttendancePending] = useState(false)
  const [attendanceError, setAttendanceError] = useState<string | null>(null)

  async function handleAvailabilitySubmit(start: string, end: string) {
    const result = await submitAvailability(event.event_id, start, end)
    if (!result.error) {
      setAvailabilityModalOpen(false)
      router.refresh()
    }
    return result
  }

  async function handleAttendanceChange(attending: boolean | null) {
    if (attendancePending) {
      return
    }

    setAttendancePending(true)
    setAttendanceError(null)
    try {
      const result = await setEventAttendance(event.event_id, attending)
      if (result.error) {
        setAttendanceError(result.error)
        return
      }

      setMyAttendance(attending)
      router.refresh()
    } catch (error) {
      console.error(
        'Event attendance request failed:',
        error instanceof Error ? error.name : 'Unknown error',
      )
      setAttendanceError(
        'We could not update your attendance. Please try again.',
      )
    } finally {
      setAttendancePending(false)
    }
  }

  async function handleScheduleUpdate(start: string, end: string) {
    const result = await updateEventSchedule(event.event_id, start, end)
    if (!result.error) {
      setEditModalOpen(false)
      window.location.reload()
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

  const goingMembers = acceptedMembers.filter(
    (member) => member.attendingEvent === true,
  )
  const notGoingMembers = acceptedMembers.filter(
    (member) => member.attendingEvent === false,
  )
  const visibleMembers = acceptedMembers.filter((member) => {
    if (memberFilter === 'GOING') {
      return member.attendingEvent === true
    }
    if (memberFilter === 'NOT_GOING') {
      return member.attendingEvent === false
    }
    return true
  })
  const filters: { value: AttendanceFilter; label: string; count: number }[] = [
    { value: 'ALL', label: 'ALL', count: acceptedMembers.length },
    { value: 'GOING', label: 'Going', count: goingMembers.length },
    { value: 'NOT_GOING', label: 'Not going', count: notGoingMembers.length },
  ]

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 sm:pb-14">
      <EventHeader
        event={event}
        isOrganiser={role === 'ORGANISER'}
        onEdit={() => setEditModalOpen(true)}
      />

      {canRespondToAttendance && (
        <section
          aria-labelledby="attendance-response-heading"
          className="mt-4 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-6"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-600">
              Your plans
            </p>
            <h2
              id="attendance-response-heading"
              className="mt-1 text-lg font-bold tracking-tight text-slate-950"
            >
              Are you going?
            </h2>
            <p aria-live="polite" className="mt-1 text-sm text-slate-600">
              {attendancePending
                ? 'Saving your response...'
                : myAttendance === true
                  ? 'You are marked as going.'
                  : myAttendance === false
                    ? 'You are marked as not going.'
                    : 'Let the group know whether you can make it.'}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-0 sm:justify-end">
            {myAttendance === null ? (
              <>
                <button
                  type="button"
                  disabled={attendancePending}
                  onClick={() => void handleAttendanceChange(true)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-wait disabled:opacity-60"
                >
                  <AttendanceCheckIcon />
                  Going
                </button>
                <button
                  type="button"
                  disabled={attendancePending}
                  onClick={() => void handleAttendanceChange(false)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-wait disabled:opacity-60"
                >
                  <AttendanceXIcon />
                  Can&apos;t make it
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={attendancePending}
                onClick={() => void handleAttendanceChange(null)}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-wait disabled:opacity-60"
              >
                Cancel response
              </button>
            )}
          </div>
          {attendanceError && (
            <p
              role="alert"
              className="mt-3 text-sm font-medium text-rose-700 sm:basis-full"
            >
              {attendanceError}
            </p>
          )}
        </section>
      )}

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
        <div
          aria-label="Filter members by attendance"
          className="mt-3 flex flex-wrap gap-2"
        >
          {filters.map((filter) => {
            const selected = memberFilter === filter.value
            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setMemberFilter(filter.value)}
                className={`inline-flex min-h-9 items-center rounded-full px-3 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 ${
                  selected
                    ? 'bg-violet-100 text-violet-900'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {filter.label}
                <span className="ml-1.5 text-xs opacity-75">
                  {filter.count}
                </span>
              </button>
            )
          })}
        </div>
        {visibleMembers.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {visibleMembers.map((member) => {
              const attendanceLabel =
                member.attendingEvent === true
                  ? 'Going'
                  : member.attendingEvent === false
                    ? 'Not going'
                    : 'No response'
              const attendanceClass =
                member.attendingEvent === true
                  ? 'bg-emerald-50 text-emerald-700'
                  : member.attendingEvent === false
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-slate-100 text-slate-600'

              return (
                <li
                  key={member.userId}
                  className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50/50 px-3 py-1.5 text-sm text-slate-800"
                >
                  <span className="font-semibold">{member.username}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-violet-700">
                    {member.role}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${attendanceClass}`}
                  >
                    {attendanceLabel}
                  </span>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-600">
            {acceptedMembers.length === 0
              ? 'No accepted members yet.'
              : memberFilter === 'GOING'
                ? 'No members are marked as going.'
                : 'No members are marked as not going.'}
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

function AttendanceCheckIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

function AttendanceXIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}
