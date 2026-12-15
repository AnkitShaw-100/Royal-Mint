import { useUser } from "@clerk/clerk-react";
import { useEffect, useState } from "react";
import { api, formatCurrency } from "@/lib/api";
import { RequireAuth } from "@/components/RequireAuth";
import { AppShell } from "@/components/AppShell";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";
import { CustomSelect } from "@/components/ui/CustomSelect";

export function TransferPage() {
  return (
    <RequireAuth>
      <AppShell>
        <Transfer />
      </AppShell>
    </RequireAuth>
  );
}

function Transfer() {
  const { user } = useUser();
  const [accounts, setAccounts] = useState([]);
  const [balances, setBalances] = useState({});
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [demoRecipient, setDemoRecipient] = useState(null);
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const senderAccounts = accounts.filter((a) => a.status === "ACTIVE");

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const accs = await api.accounts.list(user.id);
        setAccounts(accs);
        const defaultAccount = accs.find((a) => a.status === "ACTIVE") ?? null;
        if (defaultAccount) {
          setFrom(defaultAccount._id);
        } else {
          setFrom("");
        }
        const bals = await Promise.all(
          accs.map((a) =>
            api.accounts
              .balance(user.id, a._id)
              .then((b) => [a._id, b.balance]),
          ),
        );
        setBalances(Object.fromEntries(bals));

        // Load the shared demo recipient ("Ankit") so users can send money
        // to a real destination account without creating a second account.
        try {
          const recipient = await api.accounts.demoRecipient(user.id);
          setDemoRecipient(recipient);
        } catch {
          // Non-fatal: the manual receiver-ID field still works.
        }
      } catch (e) {
        setError(e.message);
      }
    })();
  }, [user]);

  const sendToDemoRecipient =
    demoRecipient && demoRecipient.accountId
      ? () => {
          setError(null);
          setSuccess(null);
          setTo(demoRecipient.accountId);
        }
      : null;
  const submit = async (e) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSuccess(null);
    const amt = parseFloat(amount);
    if (!from) return setError("No sender account found.");
    if (!to.trim()) return setError("Receiver account ID is required.");
    if (from === to.trim()) return setError("From and To must be different.");
    if (!Number.isFinite(amt) || amt <= 0)
      return setError("Enter a valid amount.");
    const senderBalance = Number(balances[from] ?? 0);
    if (amt > senderBalance) {
      return setError(
        `Insufficient balance. Available: ${formatCurrency(senderBalance, fromAcc?.currency ?? "INR")}`,
      );
    }
    setSubmitting(true);
    try {
      const txn = await api.transactions.create(user.id, {
        fromAccount: from,
        toAccount: to.trim(),
        amount: amt,
        idempotencyKey: crypto.randomUUID(),
      });
      setSuccess(
        `Transfer ${txn._id.slice(-6).toUpperCase()} ${txn.status.toLowerCase()}.`,
      );
      setAmount("");
      const bals = await Promise.all(
        accounts.map((a) =>
          api.accounts.balance(user.id, a._id).then((b) => [a._id, b.balance]),
        ),
      );
      setBalances(Object.fromEntries(bals));
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };
  const fromAcc = accounts.find((a) => a._id === from);
  return (
    <div className="pb-24 md:pb-0">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          Send money
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Move money between your Royal Mint accounts instantly.
        </p>
      </div>
      <form
        onSubmit={submit}
        className="grid gap-6 rounded-3xl border border-border bg-surface/60 p-6 md:p-8"
      >
        {/* From / To: two aligned fields */}
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          <Field label="From account">
            <CustomSelect
              value={from}
              onValueChange={setFrom}
              disabled={senderAccounts.length === 0}
              placeholder="Select sender account"
              aria-label="From account"
              options={senderAccounts.map((a) => ({
                value: a._id,
                label: formatCurrency(balances[a._id] ?? 0, a.currency),
                hint: `Account ····${a._id.slice(-4)}`,
              }))}
            />
          </Field>
          <Field label="To account">
            <input
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="Paste receiver account ID"
              className="h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm focus:border-neon focus:outline-none"
            />
          </Field>
        </div>

        {/* Quick send to the demo recipient */}
        {sendToDemoRecipient && (
          <button
            type="button"
            onClick={sendToDemoRecipient}
            aria-pressed={to === demoRecipient.accountId}
            className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition ${
              to === demoRecipient.accountId
                ? "border-neon bg-neon/10"
                : "border-dashed border-neon/50 bg-neon/5 hover:border-neon hover:bg-neon/10"
            }`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neon/15 text-neon">
              {to === demoRecipient.accountId ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-foreground">
                {to === demoRecipient.accountId
                  ? `Receiver set to ${demoRecipient.name}`
                  : `Send to ${demoRecipient.name}`}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {to === demoRecipient.accountId
                  ? "Now enter an amount below, then press Send transfer."
                  : "No one to pay yet? Tap to fill in our demo account and try a real transfer."}
              </span>
            </span>
          </button>
        )}

        {/* Amount: the focal input */}
        <Field label="Amount">
          <div className="relative">
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(e) =>
                setAmount(
                  e.target.value
                    .replace(/[^\d.]/g, "") // digits and dots only
                    .replace(/(\..*)\./g, "$1") // keep a single dot
                    .replace(/^(\d*\.\d{2}).+$/, "$1"), // max 2 decimals
                )
              }
              className="w-full rounded-2xl border border-border bg-background px-5 py-6 pr-16 font-display text-3xl font-bold focus:border-neon focus:outline-none sm:text-4xl"
            />
            {fromAcc && (
              <span className="absolute right-5 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                {fromAcc.currency}
              </span>
            )}
          </div>
        </Field>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 p-3 text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 rounded-2xl border border-neon/40 bg-neon/10 p-3 text-sm text-neon">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || senderAccounts.length === 0 || !fromAcc}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-neon px-6 py-4 text-sm font-semibold text-neon-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {submitting ? "Sending…" : "Send transfer"}
        </button>
        {senderAccounts.length === 0 && (
          <p className="text-center text-xs text-muted-foreground">
            You need at least one active account to send money.
          </p>
        )}
      </form>
    </div>
  );
}
function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}
