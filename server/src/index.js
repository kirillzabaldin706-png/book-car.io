import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { authRouter } from "../routes/auth.js";
import { catalogRouter } from "../routes/catalog.js";
import { adminRouter } from "../routes/admin.js";
import { uploadRouter } from "../routes/upload.js";
import { ordersRouter } from "../routes/orders.js";
import { csrfProtection, csrfTokenRoute } from "../middleware/csrf.js";
import { notFound, errorHandler } from "../middleware/errors.js";
import { requireAdmin } from "../middleware/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "../..");
const isProd = process.env.NODE_ENV === "production";
const PORT = Number(process.env.PORT || 3000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";

if (isProd && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  console.error("FATAL: SESSION_SECRET must be set (>=32 chars) in production");
  process.exit(1);
}

const app = express();

// За прокси (nginx) — чтобы rate-limit и IP были корректны
app.set("trust proxy", 1);

// --- Security headers ---
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        "default-src": ["'self'"],
        "script-src": ["'self'"],
        "style-src": ["'self'", "'unsafe-inline'"],
        "img-src": ["'self'", "data:", "blob:"],
        "connect-src": ["'self'"],
        "frame-ancestors": ["'none'"],
        "base-uri": ["'self'"],
        "form-action": ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    hsts: isProd ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
  })
);

// CORS только свой домен
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true); // same-origin / curl
      const allowed = CORS_ORIGIN.split(",").map((s) => s.trim());
      if (allowed.includes(origin)) return cb(null, true);
      return cb(new Error("CORS blocked"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: false, limit: "32kb" }));
app.use(cookieParser(process.env.SESSION_SECRET || "dev-only-secret-change-me-32chars"));

// Глобальный лимит
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// CSRF token endpoint (до state-changing routes)
app.get("/api/csrf", csrfTokenRoute);

// API
app.use("/api/auth", authRouter);
app.use("/api/catalog", catalogRouter);
app.use("/api/orders", csrfProtection, ordersRouter);
app.use("/api/upload", csrfProtection, uploadRouter);

// Админка: не угадываемый префикс + auth + CSRF
const ADMIN_PATH = process.env.ADMIN_PATH || "/api/sys-9f3a2c";
app.use(ADMIN_PATH, csrfProtection, requireAdmin, adminRouter);

// Статика (без секретов)
app.use(
  express.static(path.join(root, "public"), {
    maxAge: isProd ? "1h" : 0,
    setHeaders(res) {
      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  })
);

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use(notFound);
app.use(errorHandler);

// Отладка выключена в production (нет stack в ответе — в errorHandler)
app.listen(PORT, () => {
  console.log(`Book-Car secure on :${PORT} env=${process.env.NODE_ENV || "development"}`);
  if (!isProd) console.log("Dev mode: set NODE_ENV=production behind HTTPS reverse proxy");
});
