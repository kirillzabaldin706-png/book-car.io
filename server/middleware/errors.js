export function notFound(_req, res) {
  res.status(404).json({ error: "not_found" });
}

export function errorHandler(err, _req, res, _next) {
  const isProd = process.env.NODE_ENV === "production";
  if (err.message === "CORS blocked") {
    return res.status(403).json({ error: "cors_blocked" });
  }
  const status = err.status || 500;
  const body = { error: err.publicMessage || "server_error" };
  if (!isProd && err.message) body.detail = err.message;
  // Не светим stack на проде
  if (!isProd) console.error(err);
  res.status(status).json(body);
}
