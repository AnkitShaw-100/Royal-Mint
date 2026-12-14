import express from "express";
import {
  authMiddleware,
  systemUserMiddleware,
} from "../middleware/auth.middleware.js";
import {
  saveOrUpdateUserController,
  getUserController,
  getAllUsersController,
} from "../controllers/user.controller.js";

const router = express.Router();

// POST - Save or update user (called during Clerk sync)
router.post("/save", saveOrUpdateUserController);

// GET - Get all users. Sensitive (exposes every user's email), so it is
// restricted to authenticated system administrators only.
router.get("/", authMiddleware, systemUserMiddleware, getAllUsersController);

// GET - Get user by Clerk ID (requires authentication)
router.get("/:clerkId", authMiddleware, getUserController);

export default router;
