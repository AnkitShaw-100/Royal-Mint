import { Plus, Minus } from "lucide-react";
import { useState } from "react";

// Served from frontend/public (Vite exposes it at the site root).
const faqImage = "/faq-tiles.jpg";

const faqs = [
  {
    q: "Is Royal Mint a bank?",
    a: "No. Royal Mint is a transactions and ledger system. It moves money between accounts you define, not a place that holds customer deposits or issues cards.",
  },
  {
    q: "What does idempotency mean here?",
    a: "Every transfer accepts an idempotencyKey. If a request is retried (network blip, client retry, etc.) the system returns the original transaction instead of creating a duplicate.",
  },
  {
    q: "Can ledger entries be edited or deleted?",
    a: "Never. The ledger is append-only by design. Reversals create new offsetting entries so the audit trail is always intact.",
  },
  {
    q: "What happens to a transfer to a FROZEN account?",
    a: "Transfers involving non-ACTIVE accounts are rejected at the API layer with a clear error. No partial ledger writes occur.",
  },
  {
    q: "Do you send notifications?",
    a: "Yes. Registration, transfer success, and transfer failure events trigger email notifications. Failures degrade gracefully if the email service is down.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6 md:mt-32">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-stretch lg:gap-16">
        {/* Left: heading + image (image fills to match the questions height) */}
        <div className="flex flex-col">
          <p className="text-xs font-semibold uppercase tracking-wider text-neon">
            FAQ
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl md:text-5xl">
            Questions, answered.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            The essentials on how Royal Mint moves money and keeps an
            unbreakable record of every transfer.
          </p>

          <div className="relative mt-8 min-h-[220px] flex-1 overflow-hidden rounded-3xl border border-border">
            <img
              src={faqImage}
              alt="Letter tiles arranged into words, a cue that every question here has a clear answer."
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Right: questions, bottom-aligned so they end level with the image */}
        <div className="flex flex-col gap-2 lg:justify-end">
          {faqs.map((f, i) => (
            <Item key={i} q={f.q} a={f.a} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Item({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      onClick={() => setOpen(!open)}
      aria-expanded={open}
      className="block w-full rounded-2xl border border-border bg-surface/40 p-5 text-left transition-colors hover:border-neon/30 hover:bg-surface/70"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="font-display text-base font-semibold">{q}</span>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
            open
              ? "border-neon bg-neon/10 text-neon"
              : "border-border text-neon"
          }`}
        >
          {open ? (
            <Minus className="h-3.5 w-3.5" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
        </span>
      </div>
      {open && (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {a}
        </p>
      )}
    </button>
  );
}
