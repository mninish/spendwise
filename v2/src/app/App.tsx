const facts = [
  { term: 'Direction', detail: 'Luxury editorial fintech' },
  { term: 'Storage', detail: 'Local-first and private' },
  { term: 'Status', detail: 'Foundation build' },
] as const

export function App() {
  return (
    <div className="min-h-dvh bg-surface text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-10 focus:rounded focus:bg-accent focus:px-4 focus:py-2 focus:text-surface"
      >
        Skip to content
      </a>

      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-6 sm:px-10">
        <span className="font-mono text-xs tracking-[0.22em] text-ink-muted uppercase">
          SpendWise 2.0
        </span>
      </header>

      <main id="main" className="mx-auto max-w-5xl px-6 pt-14 pb-24 sm:px-10 sm:pt-24">
        <p className="font-mono text-xs tracking-[0.22em] text-accent uppercase">
          Intelligent personal finance workspace
        </p>
        <h1 className="mt-6 font-display text-7xl leading-none tracking-tight sm:text-9xl">
          AUREUS
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-muted">
          A private place to understand your money, designed so that your records stay on your
          device.
        </p>

        <dl className="mt-16 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
          {facts.map(({ term, detail }) => (
            <div key={term} className="bg-surface p-6">
              <dt className="font-mono text-xs tracking-[0.22em] text-ink-muted uppercase">
                {term}
              </dt>
              <dd className="mt-2 text-base">{detail}</dd>
            </div>
          ))}
        </dl>
      </main>
    </div>
  )
}
