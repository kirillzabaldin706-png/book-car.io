import { Router } from "express";
import { getBrands, saveBrand } from "../utils/db.js";
import { z } from "zod";
import { validate } from "../middleware/validate.js";

/**
 * Админка на скрытом префиксе + requireAdmin (404 если не админ).
 * Не светить ссылку в публичном UI.
 */
export const adminRouter = Router();

adminRouter.get("/stats", async (_req, res) => {
  const brands = await getBrands();
  res.json({ brands: brands.length, ts: Date.now() });
});

const brandSchema = z.object({
  body: z.object({
    id: z.string().regex(/^[a-z0-9-]{1,40}$/),
    name: z.string().min(1).max(80),
    country: z.string().max(80).optional(),
  }),
});

adminRouter.post("/brands", validate(brandSchema), async (req, res) => {
  const { id, name, country } = req.validated.body;
  await saveBrand(id, { name, country, models: [] });
  res.status(201).json({ ok: true });
});
