type EventDetails = {
  title: string
  event_start: string
  event_end: string
  timezone: string
}

const dateOptions: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
}

function formatEventDate(value: string, timezone: string) {
  return new Intl.DateTimeFormat(undefined, {
    ...dateOptions,
    timeZone: timezone,
  }).format(new Date(value))
}

function formatEventTime(value: string, timezone: string) {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: timezone,
    timeZoneName: 'short',
  }).format(new Date(value))
}

export default function EventHeader({
  event,
  isOrganiser,
  onEdit,
}: {
  event: EventDetails
  isOrganiser: boolean
  onEdit: () => void
}) {
  const startDate = formatEventDate(event.event_start, event.timezone)
  const endDate = formatEventDate(event.event_end, event.timezone)
  const sameDate = startDate === endDate

  return (
    <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-purple-700 to-fuchsia-700 px-5 py-6 text-white shadow-lg shadow-violet-900/10 sm:px-8 sm:py-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-violet-100">
            Event details
          </p>
          <h1 className="mt-2 break-words text-3xl font-bold tracking-tight sm:text-4xl">
            {event.title}
          </h1>
          <p className="mt-3 text-sm text-violet-100">
            {sameDate ? startDate : `${startDate} – ${endDate}`}
          </p>
        </div>
        {isOrganiser && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <PencilIcon />
            Edit event time
          </button>
        )}
      </div>

      <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <DateTimeCard
          label="Starts"
          date={startDate}
          time={formatEventTime(event.event_start, event.timezone)}
        />
        <span
          aria-hidden="true"
          className="hidden text-2xl text-violet-200 sm:block"
        >
          →
        </span>
        <DateTimeCard
          label="Ends"
          date={endDate}
          time={formatEventTime(event.event_end, event.timezone)}
        />
      </div>
    </header>
  )
}

function DateTimeCard({
  label,
  date,
  time,
}: {
  label: string
  date: string
  time: string
}) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-100">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-white">{date}</p>
      <p className="mt-0.5 text-lg font-bold text-white">{time}</p>
    </div>
  )
}

function PencilIcon() {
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
      <path d="m16 5 3 3" />
      <path d="m4 20 4.5-1 10.8-10.8a2.1 2.1 0 0 0-3-3L5.5 16 4 20Z" />
    </svg>
  )
}
