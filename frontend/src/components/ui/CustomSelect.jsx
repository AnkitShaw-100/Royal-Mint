import { useEffect, useId, useRef, useState } from "react";
import { FiChevronDown, FiCheck } from "react-icons/fi";
import { cn } from "@/lib/utils";

/**
 * CustomSelect - a fully custom, dependency-light dropdown (no native <select>,
 * no Radix). Matches the dark + neon-lime theme, is keyboard accessible, closes
 * on outside click / Escape, and has large touch targets for mobile.
 *
 * Props:
 *  - value: currently selected value
 *  - onValueChange: (value) => void
 *  - options: Array<{ value: string, label: ReactNode, hint?: ReactNode, disabled?: boolean }>
 *  - placeholder: shown when nothing is selected
 *  - disabled: disables the whole control
 *  - className: extra classes for the trigger button
 *  - buttonLabel: optional custom render of the selected value
 */
export function CustomSelect({
  value,
  onValueChange,
  options = [],
  placeholder = "Select an option",
  disabled = false,
  className,
  "aria-label": ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const listboxId = useId();

  const selected = options.find((o) => o.value === value) ?? null;

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
    };
  }, [open]);

  // When opening, highlight the selected option.
  useEffect(() => {
    if (open) {
      const idx = options.findIndex((o) => o.value === value);
      setActiveIndex(idx >= 0 ? idx : 0);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const commit = (opt) => {
    if (!opt || opt.disabled) return;
    onValueChange?.(opt.value);
    setOpen(false);
  };

  const moveActive = (dir) => {
    setActiveIndex((prev) => {
      let next = prev;
      for (let i = 0; i < options.length; i += 1) {
        next = (next + dir + options.length) % options.length;
        if (!options[next]?.disabled) return next;
      }
      return prev;
    });
  };

  const onKeyDown = (e) => {
    if (disabled) return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) setOpen(true);
        else moveActive(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) setOpen(true);
        else moveActive(-1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (!open) setOpen(true);
        else commit(options[activeIndex]);
        break;
      case "Escape":
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        break;
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        className={cn(
          "flex min-h-[48px] w-full items-center justify-between gap-2 rounded-2xl border border-border bg-background px-4 py-2.5 text-left text-sm transition focus:border-neon focus:outline-none focus:ring-1 focus:ring-neon disabled:cursor-not-allowed disabled:opacity-50",
          open && "border-neon ring-1 ring-neon",
          className,
        )}
      >
        <span
          className={cn(
            "line-clamp-1 flex-1",
            !selected && "text-muted-foreground",
          )}
        >
          {selected ? selected.label : placeholder}
        </span>
        <FiChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180 text-neon",
          )}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          className="absolute left-0 right-0 z-50 mt-2 max-h-72 overflow-auto rounded-2xl border border-border bg-background p-1.5 shadow-xl shadow-black/40 animate-in fade-in-0 zoom-in-95"
        >
          {options.length === 0 && (
            <li className="px-3 py-2 text-sm text-muted-foreground">
              No options
            </li>
          )}
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isActive = idx === activeIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                aria-disabled={opt.disabled || undefined}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => commit(opt)}
                className={cn(
                  "flex cursor-pointer select-none items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                  isActive && !opt.disabled && "bg-neon/10 text-neon",
                  isSelected && "font-semibold",
                  opt.disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="line-clamp-1">{opt.label}</span>
                  {opt.hint && (
                    <span className="line-clamp-1 text-xs text-muted-foreground">
                      {opt.hint}
                    </span>
                  )}
                </span>
                {isSelected && (
                  <FiCheck className="h-4 w-4 shrink-0 text-neon" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default CustomSelect;
