import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import {
  hashPassword,
  verifyPassword,
  signSession,
  users,
  ADMIN_USER,
  ADMIN_HASH,
} from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { csrfProtection } from "../middleware/csrf.js";

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: "too_many_attempts" },
  standardHeaders: true,
  legacyHeaders: false,
});

const registerSchema = z.object({
  body: z.object({
    email: z.string().email().max(120),
    password: z.string().min(8).max(128),
    name: z.string().min(1).max(80),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email().max(120),
    password: z.string().min(1).max(128),
  }),
});

authRouter.post(
  "/register",
  loginLimiter,
  csrfProtection,
  validate(registerSchema),
  async (req, res, next) => {
    try {
      const { email, password, name } = req.validated.body;
      const key = email.toLowerCase();
      if (users.has(key)) {
        return res.status(409).json({ error: "email_taken" });
      }
      const passwordHash = await hashPassword(password);
      users.set(key, {
        uid: key,
        email: key,
        name,
        passwordHash,
        role: "user",
      });
      res.status(201).json({ ok: true });
    } catch (e) {
      next(e);
    }
  }
);

authRouter.post(
  "/login",
  loginLimiter,
  csrfProtection,
  validate(loginSchema),
  async (req, res, next) => {
    try {
      const { email, password } = req.validated.body;
      const key = email.toLowerCase();
      let user = users.get(key);

      // Админ только через env-хеш (пароль никогда не в коде)
      if (key === (process.env.ADMIN_USER || ADMIN_USER).toLowerCase()) {
        const ok = await verifyPassword(password, process.env.ADMIN_PASSWORD_HASH || ADMIN_HASH);
        if (!ok) return res.status(401).json({ error: "invalid_credentials" });
        user = { uid: key, email: key, role: "admin", name: "Admin" };
      } else {
        if (!user) return res.status(401).json({ error: "invalid_credentials" });
        const ok = await verifyPassword(password, user.passwordHash);
        if (!ok) return res.status(401).json({ error: "invalid_credentials" });
      }

      const token = signSession({
        uid: user.uid,
        role: user.role || "user",
        exp: Date.now() + 1000 * 60 * 60 * 8,
      });
      res.cookie("sid", token, {
        httpOnly: true,
        signed: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        maxAge: 1000 * 60 * 60 * 8,
      });
      res.json({ ok: true, role: user.role || "user" });
    } catch (e) {
      next(e);
    }
  }
);

authRouter.post("/logout", csrfProtection, (req, res) => {
  res.clearCookie("sid");
  res.json({ ok: true });
});
