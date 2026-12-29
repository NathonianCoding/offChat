'use client'

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from '@headlessui/react'
import { useEffect, useState } from 'react'
import {
  inviteEventParticipant,
  searchInviteCandidates,
} from './actions'

type InviteCandidate = {
  userId: string
  username: string
}

type InviteRole = 'ORGANISER' | 'PARTICIPANT'

export default function InviteParticipants({ eventId }: { eventId: string }) {
  const [query, setQuery] = useState('')
  const [candidates, setCandidates] = useState<InviteCandidate[]>([])
  const [selected, setSelected] = useState<InviteCandidate | null>(null)
  const [invited, setInvited] = useState<InviteCandidate[]>([])
  const [inviteRole, setInviteRole] = useState<InviteRole>('PARTICIPANT')
  const [isSearching, setIsSearching] = useState(false)
  const [isInviting, setIsInviting] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [inviteError, setInviteError] = useState<string | null>(null)
  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null)
  const searchTerm = query.trim()

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2) {
      return
    }

    let ignore = false
    const timeout = window.setTimeout(() => {
      void searchInviteCandidates(eventId, term)
        .then((result) => {
          if (ignore) {
            return
          }
          if (result.error) {
            setCandidates([])
            setSearchError(result.error)
          } else {
            setCandidates(result.candidates)
          }
        })
        .catch((error: unknown) => {
          if (ignore) {
            return
          }
          console.error(
            'Invite candidate search request failed:',
            error instanceof Error ? error.name : 'Unknown error',
          )
          setCandidates([])
          setSearchError('Search is temporarily unavailable. Please try again.')
        })
        .finally(() => {
          if (!ignore) {
            setIsSearching(false)
          }
        })
    }, 300)

    return () => {
      ignore = true
      window.clearTimeout(timeout)
    }
  }, [eventId, query])

  function handleSelection(candidate: InviteCandidate | null) {
    if (!candidate || isInviting) {
      return
    }

    setSelected(candidate)
    setInviteError(null)
    setInviteSuccess(null)
  }

  async function confirmInvitation() {
    if (!selected || isInviting) {
      return
    }

    setIsInviting(true)

    try {
      const result = await inviteEventParticipant(
        eventId,
        selected.userId,
        inviteRole,
      )
      const invitedPerson = result.invited
      if (result.error || !invitedPerson) {
        setInviteError(result.error ?? 'We could not create this invitation.')
        return
      }

      setInvited((current) => [...current, invitedPerson])
      setCandidates((current) =>
        current.filter((person) => person.userId !== selected.userId),
      )
      setInviteSuccess(`Invitation created for ${invitedPerson.username}.`)
      setInviteError(null)
      setQuery('')
      setSelected(null)
      setIsSearching(false)
      setSearchError(null)
    } catch (error) {
      console.error(
        'Event invitation request failed:',
        error instanceof Error ? error.name : 'Unknown error',
      )
      setInviteError('We could not create this invitation. Please try again.')
    } finally {
      setIsInviting(false)
    }
  }

  return (
    <section
      aria-labelledby="invite-participants-heading"
      className="mt-5 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-600">
          Grow your group
        </p>
        <h2
          id="invite-participants-heading"
          className="mt-1 text-lg font-bold tracking-tight text-slate-950"
        >
          Invite participants
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Search by username to invite someone to this event.
        </p>
      </div>

      <Combobox
        value={selected}
        onChange={handleSelection}
        by="userId"
        disabled={isInviting}
      >
        <div className="relative max-w-xl">
          <ComboboxInput
            aria-label="Search usernames to invite"
            autoComplete="off"
            displayValue={(person: InviteCandidate | null) =>
              person?.username ?? query
            }
            onChange={(event) => {
              const nextQuery = event.currentTarget.value
              setQuery(nextQuery)
              setCandidates([])
              setIsSearching(nextQuery.trim().length >= 2)
              setSearchError(null)
              setSelected(null)
              setInviteError(null)
              setInviteSuccess(null)
            }}
            placeholder="Type a username..."
            className="min-h-12 w-full rounded-xl border border-slate-300 bg-white py-3 pl-4 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 disabled:bg-slate-50"
          />
          <ComboboxButton
            aria-label="Show matching users"
            className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 hover:text-violet-700"
          >
            <ChevronIcon />
          </ComboboxButton>
          {candidates.length > 0 && (
            <ComboboxOptions
              anchor="bottom"
              className="z-20 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg [--anchor-gap:0.25rem] empty:invisible"
            >
              {candidates.map((candidate) => (
                <ComboboxOption
                  key={candidate.userId}
                  value={candidate}
                  className="group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-800 data-[focus]:bg-violet-50 data-[focus]:text-violet-900"
                >
                  {({ focus }) => (
                    <>
                      <span className="font-medium">
                        {candidate.username}
                      </span>
                      {focus && (
                        <span className="text-xs font-semibold text-violet-600">
                          Invite
                        </span>
                      )}
                    </>
                  )}
                </ComboboxOption>
              ))}
            </ComboboxOptions>
          )}
        </div>
      </Combobox>

      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-slate-600">
        {isInviting
          ? `Creating invitation for ${selected?.username ?? 'participant'}...`
          : isSearching
            ? 'Searching usernames...'
            : searchError
              ? searchError
              : searchTerm.length === 1
                ? 'Enter at least 2 characters to search.'
                : searchTerm.length >= 2 && candidates.length === 0
                  ? 'No eligible users found.'
                  : ''}
      </p>
      {!selected && inviteError && (
        <p role="alert" className="mt-2 text-sm font-medium text-rose-700">
          {inviteError}
        </p>
      )}
      {inviteSuccess && (
        <p role="status" className="mt-2 text-sm font-medium text-emerald-700">
          {inviteSuccess}
        </p>
      )}

      {invited.length > 0 && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-semibold text-slate-800">
            Newly invited
          </h3>
          <ul className="mt-2 flex flex-wrap gap-2" aria-label="Newly invited participants">
            {invited.map((person) => (
              <li
                key={person.userId}
                className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-sm text-violet-900"
              >
                {person.username}
                <span className="text-xs font-medium text-violet-600">
                  Pending
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Dialog
        open={selected !== null}
        onClose={() => {
          if (!isInviting) {
            setSelected(null)
          }
        }}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-slate-950/40" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <DialogTitle className="text-lg font-bold text-slate-950">
              Invite {selected?.username}
            </DialogTitle>
            <p className="mt-1 text-sm text-slate-600">
              Choose the role for this event invitation.
            </p>
            <label
              htmlFor="invite-role"
              className="mt-5 block text-sm font-semibold text-slate-800"
            >
              Role
            </label>
            <select
              id="invite-role"
              value={inviteRole}
              disabled={isInviting}
              onChange={(event) => {
                const nextRole = event.currentTarget.value
                if (
                  nextRole === 'ORGANISER' ||
                  nextRole === 'PARTICIPANT'
                ) {
                  setInviteRole(nextRole)
                }
              }}
              className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-violet-500 focus:outline-none focus:ring-4 focus:ring-violet-500/10 disabled:bg-slate-50"
            >
              <option value="PARTICIPANT">Participant</option>
              <option value="ORGANISER">Organiser</option>
            </select>
            {inviteError && (
              <p role="alert" className="mt-3 text-sm font-medium text-rose-700">
                {inviteError}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isInviting}
                onClick={() => {
                  setSelected(null)
                  setInviteError(null)
                }}
                className="min-h-10 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isInviting}
                onClick={() => void confirmInvitation()}
                className="min-h-10 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
              >
                {isInviting ? 'Sending...' : 'Confirm invitation'}
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </section>
  )
}

function ChevronIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
