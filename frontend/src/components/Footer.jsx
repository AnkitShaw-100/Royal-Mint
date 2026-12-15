import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const slugify = (label) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const cols = [
  {
    title: "Product",
    links: ["Features", "How it works", "Pricing", "Changelog"],
  },
  {
    title: "Developers",
    links: ["API reference", "Idempotency", "Webhooks", "Status"],
  },
  {
    title: "Company",
    links: ["About", "Security", "Contact", "Terms"],
  },
];

export function Footer() {
  return (
    <footer className="mx-auto mt-20 max-w-6xl border-t border-border px-4 pb-10 pt-12 sm:px-6 md:mt-24 md:pt-16">
      <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-5 md:gap-10">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-neon" strokeWidth={2.5} />
            <span className="font-display text-lg font-bold">Royal Mint</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            A transactions and ledger system for moving money between accounts.
            Idempotent, immutable, instant.
          </p>
        </div>

        {cols.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold text-foreground">
              {col.title}
            </h4>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l}>
                  <Link
                    to={`/soon/${slugify(l)}`}
                    className="text-sm text-muted-foreground transition hover:text-neon"
                  >
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-10 select-none overflow-hidden text-center font-display text-5xl font-bold leading-none tracking-tighter text-neon sm:text-7xl md:text-9xl">
        Royal Mint
      </div>

      <p className="mt-12 text-center text-xs text-muted-foreground md:mt-16">
        © {new Date().getFullYear()} Royal Mint. All rights reserved.
      </p>
    </footer>
  );
}
