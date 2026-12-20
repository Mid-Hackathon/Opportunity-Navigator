import Link from "next/link";

export default function AuthCard({ title, description, children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/70 sm:p-8">
        <Link
          href="/"
          className="text-sm font-semibold tracking-wide text-emerald-700"
        >
          Opportunity Navigator
        </Link>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
        <div className="mt-6">{children}</div>
      </section>
    </main>
  );
}
