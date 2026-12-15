import { Webhook } from "svix";
import mongoose from "mongoose";
import userModel from "../models/user.model.js";
import accountModel from "../models/account.model.js";
import transactionModel from "../models/transaction.model.js";
import ledgerModel from "../models/ledger.model.js";

// Synthetic, non-Clerk accounts that must never be cascade-deleted even if a
// matching event somehow arrives.
const PROTECTED_CLERK_IDS = new Set(["__demo__ankit__", "__system__royal_mint__"]);

// Remove a user and everything that belongs to them (accounts, transactions
// that touch those accounts, and ledger entries for those accounts) atomically.
export async function deleteUserCascade(clerkId) {
  if (!clerkId) return { deleted: false, reason: "missing clerkId" };
  if (PROTECTED_CLERK_IDS.has(clerkId)) {
    return { deleted: false, reason: "protected account" };
  }

  let session;
  const summary = { ledgers: 0, transactions: 0, accounts: 0, user: 0 };
  try {
    session = await mongoose.startSession();
    await session.withTransaction(async () => {
      const user = await userModel.findOne({ clerkId }).session(session);
      if (!user) return;

      const accounts = await accountModel
        .find({ user: user._id })
        .select("_id")
        .session(session);
      const accountIds = accounts.map((a) => a._id);

      if (accountIds.length) {
        summary.transactions = (
          await transactionModel.deleteMany(
            {
              $or: [
                { fromAccount: { $in: accountIds } },
                { toAccount: { $in: accountIds } },
              ],
            },
            { session },
          )
        ).deletedCount;
        summary.ledgers = (
          await ledgerModel.deleteMany({ account: { $in: accountIds } }, { session })
        ).deletedCount;
      }

      summary.accounts = (
        await accountModel.deleteMany({ user: user._id }, { session })
      ).deletedCount;
      summary.user = (
        await userModel.deleteOne({ _id: user._id }, { session })
      ).deletedCount;
    });

    return { deleted: summary.user > 0, summary };
  } finally {
    if (session) await session.endSession();
  }
}

// Verify a Clerk (Svix-signed) webhook and act on it. Currently handles
// user.deleted by cascade-deleting the user and their data.
export async function clerkWebhookController(req, res) {
  try {
    const secret = process.env.CLERK_WEBHOOK_SIGNING_SECRET;
    if (!secret) {
      console.error("CLERK_WEBHOOK_SIGNING_SECRET is not configured");
      return res
        .status(500)
        .json({ status: "error", message: "Webhook secret not configured" });
    }

    // req.body is a raw Buffer here (see express.raw in the route). Svix needs
    // the exact raw payload string to verify the signature.
    const payload = Buffer.isBuffer(req.body)
      ? req.body.toString("utf8")
      : typeof req.body === "string"
        ? req.body
        : JSON.stringify(req.body);

    const headers = {
      "svix-id": req.header("svix-id"),
      "svix-timestamp": req.header("svix-timestamp"),
      "svix-signature": req.header("svix-signature"),
    };

    // verify() throws if the signature is invalid. Depending on the svix
    // version it may not return the parsed body, so parse it ourselves after
    // a successful (non-throwing) verification.
    try {
      new Webhook(secret).verify(payload, headers);
    } catch (err) {
      console.warn("Clerk webhook signature verification failed:", err.message);
      return res.status(400).json({ status: "failed", message: "Invalid signature" });
    }

    let evt;
    try {
      evt = JSON.parse(payload);
    } catch {
      return res.status(400).json({ status: "failed", message: "Invalid JSON payload" });
    }

    const eventType = evt?.type;
    console.log("Clerk webhook received:", eventType);

    if (eventType === "user.deleted") {
      const clerkId = evt.data?.id;
      const result = await deleteUserCascade(clerkId);
      console.log("Cascade delete for", clerkId, "->", result);
      return res.status(200).json({ status: "success", event: eventType, ...result });
    }

    // Acknowledge every other event so Clerk does not retry.
    return res.status(200).json({ status: "ignored", event: eventType });
  } catch (error) {
    console.error("Clerk Webhook Error:", error);
    return res
      .status(500)
      .json({ status: "error", message: "Internal server error" });
  }
}
