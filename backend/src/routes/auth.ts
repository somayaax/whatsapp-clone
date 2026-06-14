import { Router } from "express";
import { z } from "zod";
import { User, toUserPublic } from "../models/User.js";
import {
  clearAuthCookies,
  createSession,
  destroySession,
  hashPassword,
  setAuthCookies,
  verifyPassword,
} from "../services/authService.js";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errorHandler.js";

const registerSchema = z.object({
  identifier: z
    .string()
    .min(3)
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/),
  displayName: z.string().min(1).max(64),
  password: z.string().min(8),
});

const loginSchema = z.object({
  identifier: z.string().min(1),
  password: z.string().min(1),
});

export const authRouter = Router();

authRouter.post("/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", "Invalid registration data");
    }
    const { identifier, displayName, password } = parsed.data;

    const existing = await User.findOne({ identifier });
    if (existing) {
      throw new HttpError(409, "IDENTIFIER_TAKEN", "Identifier already taken");
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({ identifier, displayName, passwordHash });

    const tokens = await createSession(String(user._id));
    setAuthCookies(res, tokens);
    res.status(201).json({ user: toUserPublic(user) });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "VALIDATION_ERROR", "Invalid login data");
    }
    const { identifier, password } = parsed.data;

    const user = await User.findOne({ identifier });
    if (!user) {
      throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid credentials");
    }
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid credentials");
    }

    const tokens = await createSession(String(user._id));
    setAuthCookies(res, tokens);
    res.status(200).json({ user: toUserPublic(user) });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/logout", requireAuth, async (req, res, next) => {
  try {
    if (req.userId && req.jti) {
      await destroySession(req.userId, req.jti);
    }
    clearAuthCookies(res);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

authRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      throw new HttpError(401, "UNAUTHORIZED", "Not authenticated");
    }
    res.status(200).json(toUserPublic(user));
  } catch (err) {
    next(err);
  }
});
