import Link from "next/link";

type Panel = {
  name: string;
  description: string;
  href: string;
  emoji: string;
  accent: string;
};

const panels: Panel[] = [
  {
    name: "Customer",
    description: "Scan the table QR code, browse the menu and place your order.",
    href: "/r/demo",
    emoji: "🍽️",
    accent: "bg-amber-100 text-amber-800",
  },
  {
    name: "Manager",
    description: "Review incoming orders, accept them or cancel with a reason.",
    href: "/manager",
    emoji: "📋",
    accent: "bg-sky-100 text-sky-800",
  },
  {
    name: "Kitchen",
    description: "See accepted orders, start preparing and mark them ready.",
    href: "/kitchen",
    emoji: "👨‍🍳",
    accent: "bg-rose-100 text-rose-800",
  },
  {
    name: "Waiter",
    description: "Get table and order numbers the moment food is ready.",
    href: "/waiter",
    emoji: "🛎️",
    accent: "bg-emerald-100 text-emerald-800",
  },
];

const steps = [
  {
    title: "Scan",
    text: "Scan the QR code on your table or at the entrance.",
  },
  {
    title: "Choose",
    text: "Pick your table number and add dishes to your cart.",
  },
  {
    title: "Order",
    text: "Place your order. The manager confirms it right away.",
  },
  {
    title: "Track",
    text: "Watch your order go from preparing to ready, live.",
  },
];

const statuses = [
  { label: "Pending", style: "bg-neutral-100 text-neutral-700" },
  { label: "Accepted", style: "bg-sky-100 text-sky-800" },
  { label: "Preparing", style: "bg-amber-100 text-amber-800" },
  { label: "Ready", style: "bg-emerald-100 text-emerald-800" },
  { label: "Served", style: "bg-violet-100 text-violet-800" },
];

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-neutral-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span
              aria-hidden="true"
              className="flex size-9 items-center justify-center rounded-xl bg-amber-500 text-lg"
            >
              🍴
            </span>
            <span className="text-base sm:text-lg">Restaurant QR</span>
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
          >
            Staff login
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-gradient-to-b from-amber-50 to-neutral-50">
          <div className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 sm:py-20">
            <p className="mb-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
              Order from your table
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-5xl">
              Welcome! Scan, order and
              <span className="block text-amber-600">enjoy your meal.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-neutral-600 sm:text-lg">
              A simple QR ordering experience for guests, and a live order
              workflow that keeps your manager, kitchen and waiters in sync.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/r/demo"
                className="w-full rounded-full bg-amber-500 px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-amber-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 sm:w-auto"
              >
                View the menu
              </Link>
              <a
                href="#how-it-works"
                className="w-full rounded-full border border-neutral-300 bg-white px-6 py-3 text-base font-semibold text-neutral-800 transition hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 sm:w-auto"
              >
                How it works
              </a>
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="mx-auto max-w-5xl scroll-mt-4 px-4 py-12 sm:px-6 sm:py-16"
        >
          <h2 className="text-center text-2xl font-bold text-neutral-900 sm:text-3xl">
            Ordering in four easy steps
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-neutral-600">
            No app to install and no account needed for guests.
          </p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white"
                >
                  {index + 1}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-neutral-900">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm text-neutral-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-y border-neutral-200 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
            <h2 className="text-center text-2xl font-bold text-neutral-900 sm:text-3xl">
              Choose your panel
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-neutral-600">
              Each role sees only what it needs. Staff panels will require
              sign-in.
            </p>
            <nav aria-label="Panels" className="mt-8">
              <ul className="grid gap-4 sm:grid-cols-2">
                {panels.map((panel) => (
                  <li key={panel.name}>
                    <Link
                      href={panel.href}
                      className="group flex h-full items-start gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-white hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-12 shrink-0 items-center justify-center rounded-xl text-2xl ${panel.accent}`}
                      >
                        {panel.emoji}
                      </span>
                      <span className="flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-lg font-semibold text-neutral-900">
                            {panel.name} panel
                          </span>
                          <span
                            aria-hidden="true"
                            className="text-neutral-400 transition group-hover:translate-x-1 group-hover:text-amber-600"
                          >
                            →
                          </span>
                        </span>
                        <span className="mt-1 block text-sm text-neutral-600">
                          {panel.description}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 sm:py-16">
          <h2 className="text-2xl font-bold text-neutral-900 sm:text-3xl">
            Follow every order live
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-neutral-600">
            Every order moves through a clear workflow. Managers can also
            cancel an order with a recorded reason before it reaches the
            kitchen.
          </p>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {statuses.map((status, index) => (
              <li key={status.label} className="flex items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-sm font-medium ${status.style}`}
                >
                  {status.label}
                </span>
                {index < statuses.length - 1 && (
                  <span aria-hidden="true" className="text-neutral-400">
                    →
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-neutral-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6 text-center text-sm text-neutral-500 sm:px-6">
          © {new Date().getFullYear()} Restaurant QR Ordering. All rights
          reserved.
        </div>
      </footer>
    </div>
  );
}
