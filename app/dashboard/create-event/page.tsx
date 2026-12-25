import { createClient } from '@/lib/supabase/server'
import { io } from 'next/cache'
import { redirect } from 'next/navigation'
import CreateEventForm from './create-event-form'

export default async function CreateEventPage() {
  await io()
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
          Make a plan
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Create an event
        </h2>
        <CreateEventForm />
      </div>
    </div>
  )
}