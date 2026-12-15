import { Link, NavLink, useLocation } from "react-router-dom";
import { Sparkles, LayoutDashboard, Wallet, History, User } from "lucide-react";
import { LuArrowLeftRight } from "react-icons/lu";
import { useUser } from "@clerk/clerk-react";
import { isClerkConfigured } from "@/lib/clerk";

const nav = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/accounts", label: "Accounts", icon: Wallet },
  { to: "/transfer", label: "Transfer", icon: LuArrowLeftRight },
  { to: "/history", label: "History", icon: History },
  { to: "/profile", label: "Profile", icon: User },
];

export function AppShell({ children }) {
  const loc = useLocation();
  // Overview is allowed to size to its own content; every other page fills
  // down to the sidebar's bottom edge so the two columns end level.
  const isOverview = loc.pathname === "/dashboard";

  return (
    <div className="min-h-5/6">
      <div className="mx-auto flex max-w-6xl gap-5 px-4 pb-24 pt-8 sm:px-6 md:pb-5">
        {/* Sidebar */}
        <aside className="sticky top-8 hidden h-[88vh] w-52 shrink-0 flex-col rounded-3xl border border-border bg-surface/60 p-3 md:flex">
          <Link to="/" className="mb-8 flex items-center gap-2 px-2 pt-2">
            <Sparkles className="h-5 w-5 text-neon" strokeWidth={2.5} />
            <span className="font-display text-base font-bold">Royal Mint</span>
          </Link>

          <nav className="flex flex-col gap-1">
            {nav.map((n) => {
              const active = loc.pathname === n.to;
              const Icon = n.icon;
              return (
                <NavLink
                  key={n.to}
                  to={n.to}
                  className={`flex items-center gap-2.5 rounded-2xl px-3 py-2 text-sm font-medium transition ${active ? "bg-neon text-neon-foreground" : "text-muted-foreground hover:bg-background hover:text-foreground"}`}
                >
                  <Icon className="h-4 w-4" />
                  {n.label}
                </NavLink>
              );
            })}
          </nav>

          {/* static user chip pinned to the bottom; the logout menu lives on
              the Profile page, so tapping here just opens Profile. */}
          {isClerkConfigured && (
            <div className="mt-auto border-t border-border pt-3">
              <UserChip />
            </div>
          )}
        </aside>

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile-only top bar (no sidebar on small screens) */}
          <header className="mb-5 flex items-center justify-between md:hidden">
            <Link to="/" className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-neon" strokeWidth={2.5} />
              <span className="font-display text-base font-bold">
                Royal Mint
              </span>
            </Link>
            {isClerkConfigured && <UserChip compact />}
          </header>

          <div className={isOverview ? "" : "md:min-h-[88vh]"}>{children}</div>

          {/* Mobile bottom nav */}
          <nav className="fixed bottom-3 left-3 right-3 z-40 flex items-center justify-around rounded-full border border-border bg-background/90 p-2 backdrop-blur-xl md:hidden">
            {nav.map((n) => {
              const active = loc.pathname === n.to;
              const Icon = n.icon;
              return (
                <NavLink
                  key={n.to}
                  to={n.to}
                  className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
                    active
                      ? "bg-neon text-neon-foreground"
                      : "text-muted-foreground"
                  }`}
                  aria-label={n.label}
                >
                  <Icon className="h-5 w-5" />
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}

// Static identity chip: avatar + name, no dropdown. Links to the Profile page,
// where the Clerk menu (manage account / sign out) lives.
function UserChip({ compact }) {
  const { user } = useUser();
  if (!user) return null;
  const name = user.fullName ?? user.primaryEmailAddress?.emailAddress ?? "You";
  const initial = name.charAt(0).toUpperCase();
  const avatar = user.imageUrl ? (
    <img
      src={user.imageUrl}
      alt=""
      className="h-8 w-8 shrink-0 rounded-full object-cover"
    />
  ) : (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neon/15 text-xs font-bold text-neon">
      {initial}
    </span>
  );

  if (compact) {
    return (
      <Link to="/profile" aria-label="Profile" className="shrink-0">
        {avatar}
      </Link>
    );
  }

  return (
    <Link
      to="/profile"
      className="flex items-center gap-2.5 rounded-2xl px-2 py-1.5 transition hover:bg-background"
    >
      {avatar}
      <span className="min-w-0 truncate text-sm font-medium text-foreground">
        {name}
      </span>
    </Link>
  );
}
