import crypto from "crypto";

/**
 * Double-submit cookie CSRF:
 * - GET /api/csrf выдаёт token
 * - меняющие состояние запросы: заголовок X-CSRF-Token == cookie csrf
 */
export function csrfTokenRoute(req, res) {
  const token = crypto.randomBytes(32).toString("hex");
  res.cookie("csrf", token, {
    httpOnly: false, // читается JS для заголовка
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    signed: false,
    maxAge: 3600 * 1000,
  });
  res.json({ csrfToken: token });
}

export function csrfProtection(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const cookie = req.cookies?.csrf;
  const header = req.get("x-csrf-token");
  if (!cookie || !header || cookie !== header) {
    return res.status(403).json({ error: "csrf_rejected" });
  }
  next();
}
