import { Router } from "express";
import { z } from "zod";
import { getBrands, getBrand, getModels, seedDemo } from "../utils/db.js";
import { validate } from "../middleware/validate.js";
import { escapeHtml } from "../middleware/validate.js";

export const catalogRouter = Router();

catalogRouter.get("/brands", async (_req, res, next) => {
  try {
    await seedDemo();
    const list = await getBrands();
    // XSS: отдаём JSON, на клиенте textContent / экранирование
    res.json({
      brands: list.map((b) => ({
        id: b.id,
        name: escapeHtml(b.name),
        country: escapeHtml(b.country || ""),
      })),
    });
  } catch (e) {
    next(e);
  }
});

const brandParams = z.object({
  params: z.object({ id: z.string().regex(/^[a-z0-9-]{1,40}$/) }),
});

catalogRouter.get("/brands/:id", validate(brandParams), async (req, res, next) => {
  try {
    const brand = await getBrand(req.validated.params.id);
    if (!brand) return res.status(404).json({ error: "not_found" });
    const models = await getModels(brand.id);
    res.json({
      brand: {
        id: brand.id,
        name: escapeHtml(brand.name),
        country: escapeHtml(brand.country || ""),
      },
      models: models.map((m) => ({
        id: m.id,
        name: escapeHtml(m.name),
        years: escapeHtml(m.years || ""),
        // цену в каталоге можно показать, но заказ пересчитает сервер
        priceCents: m.priceCents ?? 0,
      })),
    });
  } catch (e) {
    next(e);
  }
});
