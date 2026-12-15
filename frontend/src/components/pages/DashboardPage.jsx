import { useUser } from "@clerk/clerk-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatCurrency } from "@/lib/api";
import { useSyncUser } from "@/hooks/useSyncUser";
import { RequireAuth } from "@/components/RequireAuth";
import { AppShell } from "@/components/AppShell";
import { Plus, TrendingUp } from "lucide-react";
import { FiArrowDownLeft, FiArrowUpRight, FiArrowRight } from "react-icons/fi";

export function DashboardPage() {
  return (
    <RequireAuth>
      <AppShell>
        <Dashboard />
      </AppShell>
    </RequireAuth>
  );
}

function getAccountId(accountRef) {
  if (!accountRef) return null;
  if (typeof accountRef === "string") return accountRef;
  if (typeof accountRef === "object" && "_id" in accountRef) {
    return String(accountRef._id);
  }
  return null;
}

function Dashboard() {
  const { user } = useUser();
  useSyncUser();
  const [accounts, setAccounts] = useState([]);
  const [balances, setBalances] = useState({});
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const [accs, ts] = await Promise.all([
          api.accounts.list(user.id),
          api.transactions.list(user.id),
        ]);
        if (cancelled) return;
        setAccounts(accs);
        setTxns(ts);
        const bals = await Promise.all(
          accs.map((a) =>
            api.accounts
              .balance(user.id, a._id)
              .then((b) => [a._id, b.balance]),
          ),
        );
        if (cancelled) return;
        setBalances(Object.fromEntries(bals));
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);
  const total = Object.values(balances).reduce((a, b) => a + b, 0);
  const outgoingTxns = txns.filter((t) =>
    accounts.some((a) => a._id === getAccountId(t.fromAccount)),
  );
  const sentCount = outgoingTxns.length;
  const recvCount = txns.length - sentCount;
  const sentTotal = outgoingTxns.reduce((s, t) => s + t.amount, 0);
  const recvTotal = txns
    .filter((t) => !accounts.some((a) => a._id === getAccountId(t.fromAccount)))
    .reduce((s, t) => s + t.amount, 0);
  return (
    <div className="space-y-6 pb-24 md:pb-0">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Your dashboard
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
          Welcome back, {user?.firstName ?? "there"}
        </h1>
      </div>
      {error && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive-foreground">
          {error}
        </div>
      )}
      <div className="grid items-stretch gap-4 md:grid-cols-3">
        <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface/60 p-6 sm:p-7 md:col-span-2">
          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total balance
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-neon/10 px-2 py-0.5 text-[10px] font-semibold text-neon">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neon" />
                Live
              </span>
            </div>
            <p className="mt-4 break-words font-display text-4xl font-bold tabular-nums text-neon sm:text-5xl">
              {loading ? "..." : formatCurrency(total)}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Across {accounts.length}{" "}
              {accounts.length === 1 ? "account" : "accounts"}
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              to="/transfer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-neon px-5 py-2.5 text-sm font-semibold text-neon-foreground transition-colors hover:bg-neon/90"
            >
              <FiArrowUpRight className="h-4 w-4" />
              Send transfer
            </Link>
            <Link
              to="/accounts"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-neon/50 hover:bg-surface"
            >
              <Plus className="h-4 w-4" />
              New account
            </Link>
          </div>
        </div>
        <ActivityStat
          total={txns.length}
          sentCount={sentCount}
          recvCount={recvCount}
          sentTotal={sentTotal}
          recvTotal={recvTotal}
          loading={loading}
        />
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">Your accounts</h2>
          <Link
            to="/accounts"
            className="group -mr-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-neon"
          >
            View all
            <FiArrowRight className="h-4 w-4 text-neon" />
          </Link>
        </div>
        {loading ? (
          <SkeletonRows />
        ) : accounts.length === 0 ? (
          <EmptyState
            title="No accounts yet"
            text="Create your first account to start sending money."
            cta={{ to: "/accounts", label: "Create account" }}
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {accounts.slice(0, 4).map((a) => (
              <AccountCard
                key={a._id}
                account={a}
                balance={balances[a._id] ?? 0}
              />
            ))}
          </div>
        )}
      </section>
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">Recent activity</h2>
          <Link
            to="/history"
            className="group -mr-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-neon"
          >
            View all
            <FiArrowRight className="h-4 w-4 text-neon" />
          </Link>
        </div>
        {loading ? (
          <SkeletonRows />
        ) : txns.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            text="Your transfers will appear here."
            cta={{ to: "/transfer", label: "Send money" }}
          />
        ) : (
          <div className="rounded-3xl border border-border bg-surface/40 divide-y divide-border">
            {txns.slice(0, 6).map((t) => (
              <TxnRow key={t._id} txn={t} accounts={accounts} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
function ActivityStat({
  total,
  sentCount,
  recvCount,
  sentTotal,
  recvTotal,
  loading,
}) {
  return (
    <div className="flex flex-col rounded-3xl border border-border bg-surface/60 p-5">
      <div className="flex items-center justify-between">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-background">
          <TrendingUp className="h-4 w-4 text-neon" />
        </span>
        <span className="text-xs text-muted-foreground">Transactions</span>
      </div>
      <p className="mt-4 font-display text-3xl font-bold tabular-nums">
        {loading ? "..." : total}
      </p>
      <p className="text-xs text-muted-foreground">total processed</p>
      <div className="mt-auto space-y-3 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neon/10">
              <FiArrowDownLeft className="h-3.5 w-3.5 text-neon" />
            </span>
            <span className="text-xs leading-tight">
              <span className="block font-medium text-foreground">
                Received
              </span>
              <span className="block text-[10px] text-muted-foreground">
                {recvCount} {recvCount === 1 ? "transfer" : "transfers"}
              </span>
            </span>
          </span>
          <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-neon">
            +{formatCurrency(recvTotal)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-500/10">
              <FiArrowUpRight className="h-3.5 w-3.5 text-red-400" />
            </span>
            <span className="text-xs leading-tight">
              <span className="block font-medium text-foreground">Sent</span>
              <span className="block text-[10px] text-muted-foreground">
                {sentCount} {sentCount === 1 ? "transfer" : "transfers"}
              </span>
            </span>
          </span>
          <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-red-400">
            -{formatCurrency(sentTotal)}
          </span>
        </div>
      </div>
    </div>
  );
}
function AccountCard({ account, balance }) {
  return (
    <Link
      to="/accounts"
      className="group block rounded-3xl border border-border bg-surface/60 p-5 transition-colors hover:border-neon/50 hover:bg-surface"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 truncate font-mono text-xs text-muted-foreground">
          •••• {account._id.slice(-6).toUpperCase()}
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${account.status === "ACTIVE" ? "bg-neon/20 text-neon" : "bg-muted text-muted-foreground"}`}
        >
          {account.status}
        </span>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{account.currency}</p>
      <p className="truncate font-display text-2xl font-bold tabular-nums">
        {formatCurrency(balance, account.currency)}
      </p>
    </Link>
  );
}
function TxnRow({ txn, accounts }) {
  const fromAccountId = getAccountId(txn.fromAccount);
  const toAccountId = getAccountId(txn.toAccount);
  const isOutgoing = accounts.some((a) => a._id === fromAccountId);
  const Icon = isOutgoing ? FiArrowUpRight : FiArrowDownLeft;
  const relevantAccountId = isOutgoing ? fromAccountId : toAccountId;
  return (
    <div className="flex items-center justify-between gap-3 p-4 transition-colors first:rounded-t-3xl last:rounded-b-3xl hover:bg-surface/70">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background">
          <Icon
            className={`h-4 w-4 ${isOutgoing ? "text-red-400" : "text-neon"}`}
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {isOutgoing ? "Sent" : "Received"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {new Date(txn.createdAt).toLocaleString()}
          </p>
          {relevantAccountId && (
            <p className="truncate text-[10px] text-muted-foreground">
              {isOutgoing ? "From" : "To"} ••••
              {String(relevantAccountId).slice(-6).toUpperCase()}
            </p>
          )}
        </div>
      </div>
      <div className="shrink-0 text-right">
        <p
          className={`font-mono text-sm font-semibold tabular-nums ${isOutgoing ? "text-red-400" : "text-neon"}`}
        >
          {isOutgoing ? "−" : "+"}
          {formatCurrency(txn.amount)}
        </p>
        <p className="text-[10px] text-muted-foreground">{txn.status}</p>
      </div>
    </div>
  );
}
function SkeletonRows() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-16 animate-pulse rounded-2xl border border-border bg-surface/40"
        />
      ))}
    </div>
  );
}
function EmptyState({ title, text, cta }) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-surface/40 p-10 text-center">
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      <Link
        to={cta.to}
        className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-neon px-5 py-2.5 text-sm font-semibold text-neon-foreground transition-colors hover:bg-neon/90"
      >
        {cta.label}
      </Link>
    </div>
  );
}
