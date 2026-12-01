/**
 * Серверная валидация через Zod — формы не доверяем с клиента
 */
export function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    if (!parsed.success) {
      return res.status(400).json({
        error: "validation_error",
        issues: parsed.error.issues.map((i) => ({ path: i.path, message: i.message })),
      });
    }
    req.validated = parsed.data;
    next();
  };
}

/** Экранирование для HTML-контекста (XSS) */
export function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
