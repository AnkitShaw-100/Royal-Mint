import { Link } from "react-router-dom";
import { Check, Zap, ShieldCheck, Repeat } from "lucide-react";
import { FiArrowUpRight, FiArrowDownLeft, FiArrowRight } from "react-icons/fi";

export function Hero() {
  return (
    <section className="relative mx-auto max-w-6xl px-4 sm:px-6 md:pt-14">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left: copy */}
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1 text-xs text-muted-foreground">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-neon" />
            </span>
            <span>Live transactions ledger</span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl md:text-6xl">
            Move money between accounts in{" "}
            <span className="text-neon">milliseconds</span>.
          </h1>

          <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
            A transactions system for sending money from one account to another.
            Double-entry ledger, immutable records, and a clean API, built for
            builders and finance teams.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/dashboard"
              className="group inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-neon px-6 py-3 text-sm font-semibold text-neon-foreground transition hover:opacity-90 sm:w-48"
            >
              Open dashboard
              <FiArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <a
              href="#how"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-border bg-surface/60 px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-surface sm:w-48"
            >
              How it works
            </a>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-3 border-t border-border pt-6 sm:gap-6">
            <Tag icon={Zap} label="P50 under 80ms" />
            <Tag icon={ShieldCheck} label="Immutable ledger" />
            <Tag icon={Repeat} label="Idempotent" />
          </div>
        </div>

        {/* Right: live ledger panel */}
        <LiveLedgerPanel />
      </div>
    </section>
  );
}

function Tag({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <Icon className="h-3.5 w-3.5 shrink-0 text-neon" />
      <span className="truncate">{label}</span>
    </div>
  );
}

const sample = [
  {
    from: "ACME-OPS",
    to: "PAYROLL-7821",
    amt: 4250.0,
    dir: "out",
    status: "Completed",
    time: "now",
  },
  {
    from: "STRIPE-CONNECT",
    to: "ACME-OPS",
    amt: 18920.55,
    dir: "in",
    status: "Completed",
    time: "12s",
  },
  {
    from: "ACME-OPS",
    to: "VENDOR-9012",
    amt: 312.4,
    dir: "out",
    status: "Completed",
    time: "48s",
  },
  {
    from: "USER-22094",
    to: "ACME-OPS",
    amt: 99.0,
    dir: "in",
    status: "Pending",
    time: "1m",
  },
];

function formatAmount(amt) {
  return amt.toLocaleString("en-US", { minimumFractionDigits: 2 });
}

function LiveLedgerPanel() {
  return (
    <div className="relative lg:pl-2">
      {/* soft, offset accent glow instead of a centered blob */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-8 -z-10 h-56 w-56 rounded-full bg-neon/10 blur-3xl"
      />
      <div className="overflow-hidden rounded-2xl border border-border bg-surface/70 shadow-card backdrop-blur">
        {/* window chrome */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-border bg-surface-elevated/50 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </div>
          <span className="justify-self-center font-mono text-[11px] text-muted-foreground">
            Live ledger
          </span>
          <span className="inline-flex items-center justify-self-end gap-1.5 text-[10px] font-semibold tracking-wide text-neon">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neon" />
            LIVE
          </span>
        </div>

        {/* summary */}
        <div className="grid grid-cols-2 gap-4 px-5 py-5">
          <div className="min-w-0">
            <p className="text-[11px] text-muted-foreground">Cleared today</p>
            <p className="mt-1 truncate font-display text-2xl font-bold tabular-nums text-neon sm:text-[1.7rem]">
              $1,284,902
            </p>
          </div>
          <div className="min-w-0 text-right">
            <p className="text-[11px] text-muted-foreground">Transfers</p>
            <p className="mt-1 truncate font-display text-2xl font-bold tabular-nums sm:text-[1.7rem]">
              12,847
            </p>
          </div>
        </div>

        {/* feed */}
        <div className="divide-y divide-border border-t border-border">
          {sample.map((t, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  t.dir === "in"
                    ? "bg-neon/15 text-neon"
                    : "bg-surface-elevated text-foreground/60"
                }`}
              >
                {t.dir === "in" ? (
                  <FiArrowDownLeft className="h-4 w-4" />
                ) : (
                  <FiArrowUpRight className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate font-mono text-xs text-foreground/90">
                  <span className="truncate">{t.from}</span>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" />
                  <span className="truncate">{t.to}</span>
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  {t.status === "Completed" ? (
                    <Check className="h-3 w-3 text-neon" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400/70" />
                  )}
                  <span>{t.status}</span>
                  <span className="h-0.5 w-0.5 rounded-full bg-muted-foreground/40" />
                  <span>{t.time}</span>
                </p>
              </div>
              <p
                className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${
                  t.dir === "in" ? "text-neon" : "text-foreground"
                }`}
              >
                {t.dir === "in" ? "+" : "−"}${formatAmount(t.amt)}
              </p>
            </div>
          ))}
        </div>

        {/* footer: the product's actual differentiator */}
        <div className="flex items-center gap-2 border-t border-border bg-surface-elevated/30 px-5 py-3">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-neon" />
          <p className="text-[11px] text-muted-foreground">
            Every transfer posts a balanced double-entry, then becomes
            immutable.
          </p>
        </div>
      </div>
    </div>
  );
}
