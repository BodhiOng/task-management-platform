import Link from "next/link";

const features = [
  { title: "Organize work", description: "Create tasks with clear owners, priorities, and statuses." },
  { title: "Keep context together", description: "Use task comments to keep decisions and updates close to the work." },
  { title: "See what matters", description: "Track progress with simple filters, search, and task workflows." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-16 sm:px-10 lg:px-16">
        <div className="max-w-3xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.25em] text-cyan-300">
            Task Management Platform
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Make progress visible.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Plan work, collaborate with your team, and move tasks from idea to done with a focused workflow built for clarity.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/login" className="rounded-full bg-cyan-300 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-200">
              Sign in
            </Link>
            <Link href="/register" className="rounded-full border border-slate-600 px-6 py-3 font-semibold text-white transition hover:border-cyan-300 hover:text-cyan-300">
              Create an account
            </Link>
          </div>
        </div>
        <div className="mt-20 grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.title} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h2 className="text-lg font-semibold">{feature.title}</h2>
              <p className="mt-3 leading-7 text-slate-400">{feature.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
