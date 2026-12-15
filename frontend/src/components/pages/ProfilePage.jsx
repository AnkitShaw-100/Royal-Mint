import { useUser, UserButton } from "@clerk/clerk-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { isClerkConfigured } from "@/lib/clerk";
import { RequireAuth } from "@/components/RequireAuth";
import { AppShell } from "@/components/AppShell";
import { Mail, Calendar, Fingerprint, Database } from "lucide-react";
import { FiCopy, FiCheck } from "react-icons/fi";

export function ProfilePage() {
  return (
    <RequireAuth>
      <AppShell>
        <Profile />
      </AppShell>
    </RequireAuth>
  );
}

function Profile() {
  const { user } = useUser();
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!user) return;
    api.users
      .me(user.id)
      .then(setDbUser)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  const email = user?.primaryEmailAddress?.emailAddress;
  const initial = (user?.fullName ?? "?").charAt(0).toUpperCase();
  const memberSince = dbUser?.createdAt
    ? new Date(dbUser.createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="space-y-6 pb-24 md:pb-0">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Profile</h1>

      {/* Identity header */}
      <div className="rounded-3xl border border-border bg-surface/60 p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="relative shrink-0">
              {user?.imageUrl ? (
                <img
                  src={user.imageUrl}
                  alt={user?.fullName ?? "Profile"}
                  className="h-20 w-20 rounded-full object-cover ring-2 ring-neon/50 sm:h-24 sm:w-24"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-background font-display text-2xl font-bold text-neon ring-2 ring-neon/50 sm:h-24 sm:w-24">
                  {initial}
                </div>
              )}
              <span className="absolute bottom-1 right-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-surface bg-background">
                <span className="h-2 w-2 rounded-full bg-neon" />
              </span>
            </div>
            <div className="min-w-0">
              <h2 className="break-words font-display text-2xl font-bold sm:text-3xl">
                {user?.fullName ?? "Not available"}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 break-all text-sm text-muted-foreground">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                {email ?? "No email on file"}
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-neon/30 bg-neon/10 px-2.5 py-0.5 text-[11px] font-semibold text-neon">
                <span className="h-1.5 w-1.5 rounded-full bg-neon" />
                Active account
              </span>
            </div>
          </div>
          {isClerkConfigured && (
            <div className="flex shrink-0 flex-col items-center gap-1">
              <UserButton
                afterSignOutUrl="/"
                appearance={{ elements: { userButtonAvatarBox: "h-10 w-10" } }}
              />
              <span className="text-[10px] text-muted-foreground">Account</span>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive-foreground">
          {error}
        </div>
      )}

      {/* Account details record */}
      <div className="overflow-hidden rounded-3xl border border-border bg-surface/60">
        <div className="border-b border-border px-6 py-4">
          <h3 className="text-sm font-semibold">Account details</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Identifiers for your account across Royal Mint.
          </p>
        </div>
        <dl className="divide-y divide-border">
          <DetailRow
            icon={Fingerprint}
            label="Clerk ID"
            value={user?.id}
            mono
            copyable
          />
          <DetailRow icon={Mail} label="Email" value={email} copyable />
          <DetailRow
            icon={Calendar}
            label="Member since"
            value={memberSince}
            loading={loading}
          />
          <DetailRow
            icon={Database}
            label="Database ID"
            value={dbUser?._id}
            mono
            copyable
            loading={loading}
          />
        </dl>
      </div>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value, mono, copyable, loading }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };
  const display = loading ? "Loading..." : (value ?? "Not available");
  const canCopy = copyable && value && !loading;
  return (
    <div className="flex items-center gap-4 px-6 py-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-background text-muted-foreground">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p
          className={`mt-0.5 break-all text-sm ${mono ? "font-mono text-neon" : "font-medium text-foreground"}`}
        >
          {display}
        </p>
      </div>
      {canCopy && (
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${label}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-neon/50 hover:text-neon"
        >
          {copied ? (
            <FiCheck className="h-4 w-4 text-neon" />
          ) : (
            <FiCopy className="h-4 w-4" />
          )}
        </button>
      )}
    </div>
  );
}
