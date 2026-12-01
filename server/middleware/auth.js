import crypto from "crypto";
import bcrypt from "bcrypt";

// In-memory demo store (замените на Firestore Admin / Postgres)
export const users = new Map();

const ADMIN_USER = process.env.ADMIN_USER || "admin";
// Пароль только хеш. Сгенерировать: node -e "require('bcrypt').hash('yourpass',12).then(console.log)"
const ADMIN_HASH =
  process.env.ADMIN_PASSWORD_HASH ||
  "$2b$12$placeholder_replace_with_real_bcrypt_hash____________";

export function hashPassword(plain) {
  return bcrypt.hash(plain, 12);
}

export function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

export function signSession(payload) {
  const secret = process.env.SESSION_SECRET || "dev-only-secret-change-me-32chars";
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function readSession(token) {
  if (!token || !token.includes(".")) return null;
  const secret = process.env.SESSION_SECRET || "dev-only-secret-change-me-32chars";
  const [body, sig] = token.split(".");
  const expect = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expect);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (data.exp && Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

export function requireAuth(req, res, next) {
  const token = req.signedCookies?.sid || req.cookies?.sid;
  const session = readSession(token);
  if (!session?.uid) {
    return res.status(401).json({ error: "unauthorized" });
  }
  req.user = session;
  next();
}

export function requireAdmin(req, res, next) {
  const token = req.signedCookies?.sid || req.cookies?.sid;
  const session = readSession(token);
  if (!session?.uid || session.role !== "admin") {
    return res.status(404).json({ error: "not_found" }); // не палим админку
  }
  req.user = session;
  next();
}

export { ADMIN_USER, ADMIN_HASH };
