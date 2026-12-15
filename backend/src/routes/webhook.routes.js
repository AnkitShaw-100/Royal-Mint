import express from "express";
import { clerkWebhookController } from "../controllers/webhook.controller.js";

const router = express.Router();

// Clerk posts here on user lifecycle events (we act on user.deleted).
// express.raw keeps the body as a Buffer so the Svix signature can be verified
// against the exact bytes Clerk sent.
router.post(
  "/clerk",
  express.raw({ type: "application/json" }),
  clerkWebhookController,
);

export default router;
