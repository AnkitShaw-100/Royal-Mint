import { Link, useParams } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { FiArrowLeft } from "react-icons/fi";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

// Friendly titles for the footer slugs; anything else falls back to the
// prettified slug so new links work without edits here.
const TITLES = {
  features: "Features",
  "how-it-works": "How it works",
  pricing: "Pricing",
  changelog: "Changelog",
  "api-reference": "API reference",
  idempotency: "Idempotency",
  webhooks: "Webhooks",
  status: "Status",
  about: "About",
  security: "Security",
  contact: "Contact",
  terms: "Terms",
};

function prettify(slug) {
  return (slug ?? "")
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function ComingSoonPage() {
  const { slug } = useParams();
  const title = TITLES[slug] ?? prettify(slug) ?? "This page";

  return (
    <div className="flex min-h-screen flex-col overflow-hidden">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-md text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-neon/30 bg-neon/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neon">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
            Coming soon
          </span>
          <h1 className="mt-6 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            We are still building this page. Check back soon to see what we have
            in store for {title.toLowerCase()}.
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-neon px-6 py-2.5 text-sm font-semibold text-background transition-colors hover:bg-neon/90"
          >
            <FiArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
