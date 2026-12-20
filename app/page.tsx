import tailwind from "tailwindcss/tailwind.css";
import Link from "next/link";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#fbfaff] text-[#241b35]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-18rem] h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-[#e9e1ff] opacity-60 blur-3xl"
      />

      <header className="relative z-10 flex w-full items-center justify-between px-6 py-6 sm:px-10 lg:px-16">
        <a href="#" aria-label="offChat home" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6d4bd1] text-lg font-bold text-white shadow-sm shadow-[#6d4bd1]/20">
            o
          </span>
          <span className="text-lg font-semibold tracking-tight">offChat</span>
        </a>

        <nav aria-label="Account" className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-full px-4 py-2.5 text-sm font-medium text-[#514765] transition-colors hover:bg-[#f0ecf9] hover:text-[#35245e]"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-[#6d4bd1] px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-[#6d4bd1]/20 transition-colors hover:bg-[#5d3ec0]"
          >
            Sign up
          </Link>
        </nav>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-6 pb-20 text-center">
        <div className="flex flex-col items-center">
          <div className="mb-7 flex items-center gap-2 rounded-full border border-[#e9e3f5] bg-white/70 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[#786a91] shadow-sm shadow-[#47306c]/[0.03]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8d70df]" />
            Plans made together
          </div>
          <h1 className="text-6xl font-semibold tracking-[-0.06em] text-[#2c2140] sm:text-7xl md:text-8xl">
            offChat
          </h1>
          <p className="mt-5 text-lg font-medium tracking-tight text-[#756987] sm:text-2xl">
            Where plans leave the group chat
          </p>
        </div>
      </main>
    </div>
  );
}
