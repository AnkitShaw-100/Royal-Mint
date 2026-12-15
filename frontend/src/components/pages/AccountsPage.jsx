import { useUser } from "@clerk/clerk-react";
import { useEffect, useState } from "react";
import { api, formatCurrency } from "@/lib/api";
import { RequireAuth } from "@/components/RequireAuth";
import { AppShell } from "@/components/AppShell";
import {
  Plus,
  MoreVertical,
  Lock,
  Unlock,
  Trash2,
  Wallet,
  Copy,
  Check,
} from "lucide-react";

export function AccountsPage() {
  return (
    <RequireAuth>
      <AppShell>
        <Accounts />
      </AppShell>
    </RequireAuth>
  );
}

function Accounts() {
  const { user } = useUser();
  const [accounts, setAccounts] = useState([]);
  const [balances, setBalances] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const load = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const accs = await api.accounts.list(user.id);
      setAccounts(accs);
      const bals = await Promise.all(
        accs.map((a) =>
          api.accounts.balance(user.id, a._id).then((b) => [a._id, b.balance]),
        ),
      );
      setBalances(Object.fromEntries(bals));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);
  const create = async () => {
    if (!user) return;
    setBusy(true);
    try {
      await api.accounts.create(user.id);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const setStatus = async (id, status) => {
    if (!user) return;
    try {
      await api.accounts.setStatus(user.id, id, status);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };
  const remove = async (id) => {
    if (!user) return;
    if (!confirm("Close this account?")) return;
    try {
      await api.accounts.remove(user.id, id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <div className="space-y-6 pb-24 md:pb-0">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            Accounts
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your Royal Mint accounts.
          </p>
        </div>
        <button
          onClick={create}
          disabled={busy}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-2xl bg-neon px-5 text-sm font-semibold text-neon-foreground transition hover:opacity-90 disabled:opacity-50 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          New account
        </button>
      </div>
      {error && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
          {error}
        </div>
      )}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-3xl border border-border bg-surface/40"
            />
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-surface/40 p-12 text-center">
          <h3 className="font-display text-xl font-bold">No accounts yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Create your first Royal Mint account above.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {accounts.map((a) => (
            <AccountCard
              key={a._id}
              account={a}
              balance={balances[a._id] ?? 0}
              onFreeze={() => setStatus(a._id, "FROZEN")}
              onActivate={() => setStatus(a._id, "ACTIVE")}
              onClose={() => remove(a._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function getAccountId(account) {
  if (!account) return "";
  if (typeof account === "string") return account;
  return String(account._id ?? account.id ?? account.accountId ?? "");
}

function AccountCard({ account, balance, onFreeze, onActivate, onClose }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const accountId = getAccountId(account);

  const copyAccountId = async () => {
    if (!accountId) return;
    await navigator.clipboard.writeText(accountId);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const statusTone =
    account.status === "ACTIVE"
      ? { chip: "bg-neon/15 text-neon", dot: "bg-neon" }
      : account.status === "FROZEN"
        ? { chip: "bg-blue-500/20 text-blue-300", dot: "bg-blue-300" }
        : {
            chip: "bg-muted text-muted-foreground",
            dot: "bg-muted-foreground",
          };

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-border bg-surface/50 p-6 transition-colors hover:border-neon/40">
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neon/10 text-neon ring-1 ring-inset ring-neon/20">
            <Wallet className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Account
            </p>
            <div className="mt-1 inline-flex max-w-full items-center gap-1 rounded-lg bg-neon/10 px-2 py-1 ring-1 ring-inset ring-neon/20">
              <span className="truncate font-mono text-xs font-semibold text-neon">
                acc_{accountId.slice(-10)}
              </span>
              <button
                type="button"
                onClick={copyAccountId}
                aria-label={copied ? "Copied" : "Copy account ID"}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-neon/70 transition hover:bg-neon/20 hover:text-neon"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-neon" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
        <button
          onClick={() => setOpen(!open)}
          aria-label="Account options"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-background hover:text-foreground"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      </div>

      <div className="relative mt-6">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Available balance
        </p>
        <p className="mt-1 break-words font-display text-3xl font-bold tabular-nums text-neon sm:text-4xl">
          {formatCurrency(balance, account.currency)}
        </p>
      </div>

      <div className="relative mt-5 flex items-center justify-between border-t border-border pt-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusTone.chip}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${statusTone.dot}`} />
          {account.status}
        </span>
        <span className="text-[10px] text-muted-foreground">
          Opened {new Date(account.createdAt).toLocaleDateString()}
        </span>
      </div>
      {open && (
        <div className="absolute right-4 top-16 z-10 w-44 overflow-hidden rounded-2xl border border-border bg-popover shadow-xl">
          {account.status === "ACTIVE" ? (
            <button
              onClick={() => {
                setOpen(false);
                onFreeze();
              }}
              className="flex min-h-11 w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-surface"
            >
              <Lock className="h-3.5 w-3.5" />
              Freeze
            </button>
          ) : (
            <button
              onClick={() => {
                setOpen(false);
                onActivate();
              }}
              className="flex min-h-11 w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-surface"
            >
              <Unlock className="h-3.5 w-3.5" />
              Activate
            </button>
          )}
          <button
            onClick={() => {
              setOpen(false);
              onClose();
            }}
            className="flex min-h-11 w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-destructive hover:bg-surface"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Close account
          </button>
        </div>
      )}
    </div>
  );
}
