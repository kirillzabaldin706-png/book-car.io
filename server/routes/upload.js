import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.js";

export const uploadRouter = Router();

const uploadDir = path.resolve("uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const MAX = 2 * 1024 * 1024; // 2 MB

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const ext = file.mimetype === "application/pdf" ? ".pdf" : ".img";
      cb(null, `${Date.now()}-${Math.random().toString(16).slice(2)}${ext}`);
    },
  }),
  limits: { fileSize: MAX, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      return cb(Object.assign(new Error("file_type"), { status: 400, publicMessage: "file_type" }));
    }
    cb(null, true);
  },
});

uploadRouter.post(
  "/",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }),
  requireAuth,
  (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ error: "file_too_large" });
        }
        return res.status(400).json({ error: err.publicMessage || "upload_error" });
      }
      if (!req.file) return res.status(400).json({ error: "no_file" });
      // Не отдаём полный путь сервера
      res.status(201).json({
        ok: true,
        id: path.basename(req.file.filename),
        mime: req.file.mimetype,
        size: req.file.size,
      });
    });
  }
);
