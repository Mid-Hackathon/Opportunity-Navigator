import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
      <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
        Opportunity Navigator
      </p>
      <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
        Find opportunities that move you forward.
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
        Discover scholarships and internships for students across Pakistan.
      </p>
      <div className="mt-10 flex gap-4">
        <Link
          className="rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800"
          href="/signup"
        >
          Get started
        </Link>
        <Link
          className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-800 hover:bg-white"
          href="/login"
        >
          Log in
        </Link>
      </div>
    </main>
  );
}
