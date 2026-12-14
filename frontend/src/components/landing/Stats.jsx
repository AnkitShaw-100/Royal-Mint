const stats = [
  { n: "$2.4B", label: "Cleared volume" },
  { n: "47ms", label: "Median post time" },
  { n: "99.99%", label: "Uptime (90d)" },
  { n: "0", label: "Lost ledger entries" },
];

export function Stats() {
  return (
    <section className="mx-auto mt-20 max-w-6xl px-4 sm:px-6 md:mt-32">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-background p-6 text-center sm:p-8">
            <p className="font-display text-3xl font-bold text-neon sm:text-4xl md:text-5xl">
              {s.n}
            </p>
            <p className="mt-2 text-[11px] uppercase tracking-wider text-muted-foreground sm:text-xs">
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
