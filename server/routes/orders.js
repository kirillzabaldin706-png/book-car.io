import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { validate } from "../middleware/validate.js";
import { serverPriceForModel } from "../utils/db.js";
import { requireAuth } from "../middleware/auth.js";

export const ordersRouter = Router();

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: "too_many_orders" },
});

const orderSchema = z.object({
  body: z.object({
    brandId: z.string().regex(/^[a-z0-9-]{1,40}$/),
    modelId: z.string().regex(/^[a-z0-9-]{1,40}$/),
    // clientPrice ИГНОРИРУЕТСЯ — цена только с сервера
    clientPrice: z.number().optional(),
  }),
});

ordersRouter.post(
  "/",
  orderLimiter,
  requireAuth,
  validate(orderSchema),
  async (req, res) => {
    const { brandId, modelId } = req.validated.body;
    const priceCents = serverPriceForModel(brandId, modelId);
    if (priceCents === null) {
      return res.status(400).json({ error: "unknown_item" });
    }
    // Здесь запись заказа в БД параметризованным запросом
    res.status(201).json({
      ok: true,
      brandId,
      modelId,
      priceCents, // серверная цена
      ignoredClientPrice: req.validated.body.clientPrice ?? null,
    });
  }
);
