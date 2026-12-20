export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12"
    >
      <span className="sr-only">Loading dashboard</span>
      <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
      <div className="mt-3 h-8 w-56 animate-pulse rounded bg-slate-200" />
      <div className="mt-6 flex gap-4 overflow-hidden">
        <div className="h-48 w-[min(82vw,22rem)] shrink-0 animate-pulse rounded-2xl bg-slate-100" />
        <div className="hidden h-48 w-[min(82vw,22rem)] shrink-0 animate-pulse rounded-2xl bg-slate-100 sm:block" />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    </div>
  )
}
