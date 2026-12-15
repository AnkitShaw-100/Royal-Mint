import { useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { FiArrowRight, FiCheck } from "react-icons/fi";

const steps = [
  {
    n: "01",
    title: "Open an account",
    text: "Create one or more accounts, each in the currency you choose. No paperwork, no waiting.",
    visual: "account",
  },
  {
    n: "02",
    title: "Send a transfer",
    text: "Move money from one account to another in a single step. Repeat it safely, it only ever sends once.",
    visual: "transfer",
  },
  {
    n: "03",
    title: "It settles instantly",
    text: "The money leaves one account and lands in the other together, and the record can never be changed.",
    visual: "settle",
  },
];

export function HowItWorks() {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();

  // Measure the spine so it runs only from the first node to the last node,
  // never extending past step 03 into empty space below.
  const [spine, setSpine] = useState({ top: 0, height: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const nodes = el.querySelectorAll("[data-node]");
      if (nodes.length === 0) return;
      const box = el.getBoundingClientRect();
      const first = nodes[0].getBoundingClientRect();
      const last = nodes[nodes.length - 1].getBoundingClientRect();
      const top = first.top - box.top + first.height / 2;
      const bottom = last.top - box.top + last.height / 2;
      setSpine({ top, height: Math.max(0, bottom - top) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 55%"],
  });
  const fill = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <section id="how" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6 md:mt-32">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-neon">
          How it works
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold leading-tight sm:text-3xl md:text-5xl">
          From request to receipt, in three steps.
        </h2>
      </div>

      <div ref={ref} className="relative mt-12 md:mt-16">
        {/* journey spine: a dim track with a neon fill that grows on scroll,
            bounded to the first/last node positions */}
        <div
          className="pointer-events-none absolute left-4 w-px -translate-x-1/2 bg-border sm:left-5"
          style={{ top: spine.top, height: spine.height }}
        />
        <motion.div
          aria-hidden
          style={{
            top: spine.top,
            height: spine.height,
            scaleY: prefersReduced ? 1 : fill,
          }}
          className="pointer-events-none absolute left-4 w-[3px] -translate-x-1/2 origin-top rounded-full bg-neon shadow-[0_0_12px_rgba(192,255,62,0.5)] sm:left-5"
        />

        <ol className="space-y-12 sm:space-y-16">
          {steps.map((s, i) => (
            <li
              key={s.n}
              className="relative grid items-center gap-5 pl-14 sm:pl-16 md:grid-cols-[1fr_1fr] md:gap-10"
            >
              {/* node marker on the spine */}
              <StepNode
                progress={fill}
                index={i}
                total={steps.length}
                prefersReduced={prefersReduced}
                number={s.n}
              />

              <div>
                <h3 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                  {s.title}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {s.text}
                </p>
              </div>

              <StepVisual kind={s.visual} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function StepNode({ progress, index, total, prefersReduced, number }) {
  // The point along the spine (0, 0.5, 1) where this node sits; light it up
  // just before the fill reaches it.
  const point = total <= 1 ? 0 : index / (total - 1);
  const glow = useTransformGlow(progress, point, prefersReduced);

  return (
    <div
      data-node
      className="absolute left-4 top-1/2 -translate-x-1/2 -translate-y-1/2 sm:left-5"
    >
      {/* dim base */}
      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background font-display text-xs font-bold text-muted-foreground">
        {number}
      </div>
      {/* active overlay, crossfaded in via scroll */}
      <motion.div
        aria-hidden
        style={{ opacity: glow }}
        className="absolute inset-0 flex h-9 w-9 items-center justify-center rounded-full border border-neon bg-neon/10 font-display text-xs font-bold text-neon shadow-[0_0_14px_rgba(192,255,62,0.35)]"
      >
        {number}
      </motion.div>
    </div>
  );
}

// Small helper so hook order stays stable (steps is a fixed-length list).
function useTransformGlow(progress, point, prefersReduced) {
  const glow = useTransform(
    progress,
    [Math.max(0, point - 0.18), point],
    [0, 1],
  );
  return prefersReduced ? 1 : glow;
}

function Chip({ children }) {
  return (
    <span className="truncate rounded-lg border border-border bg-background px-2.5 py-1 font-mono text-[11px] text-foreground/80">
      {children}
    </span>
  );
}

function StepVisual({ kind }) {
  if (kind === "account") {
    return (
      <VisualCard>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">New account</span>
          <span className="rounded-full bg-neon/15 px-2 py-0.5 text-[10px] font-semibold text-neon">
            ACTIVE
          </span>
        </div>
        <p className="mt-4 font-display text-2xl font-bold tabular-nums">
          $0.00
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          US Dollar account, ready to use
        </p>
      </VisualCard>
    );
  }

  if (kind === "transfer") {
    return (
      <VisualCard>
        <div className="flex items-center gap-2">
          <Chip>Checking</Chip>
          <FiArrowRight className="h-4 w-4 shrink-0 text-neon" />
          <Chip>Savings</Chip>
        </div>
        <p className="mt-4 font-display text-2xl font-bold tabular-nums text-neon">
          $250.00
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          One request, sent instantly
        </p>
      </VisualCard>
    );
  }

  // settle: double-entry explained in plain language
  return (
    <VisualCard>
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-sm text-muted-foreground">
          Sent from Checking
        </span>
        <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-foreground">
          −$250.00
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-sm text-muted-foreground">
          Received in Savings
        </span>
        <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-neon">
          +$250.00
        </span>
      </div>
      <div className="mt-3 flex items-center gap-1.5 border-t border-border pt-3 text-xs font-medium text-neon">
        <FiCheck className="h-3.5 w-3.5" />
        Balanced and final
      </div>
    </VisualCard>
  );
}

function VisualCard({ children }) {
  return (
    <div className="rounded-2xl border border-border bg-surface/50 p-5 transition-colors hover:border-neon/30">
      {children}
    </div>
  );
}
