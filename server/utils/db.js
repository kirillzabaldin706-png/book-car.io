/**
 * Доступ к данным ТОЛЬКО через этот слой.
 * Если подключите Postgres — только параметризованные запросы ($1, $2), никогда string concat.
 *
 * Пример Postgres:
 *   await pool.query('SELECT * FROM brands WHERE id = $1', [id]);
 *
 * Сейчас: память + опционально Firebase Admin (секреты только на сервере).
 */

const brands = new Map();

export async function getBrands() {
  return [...brands.values()];
}

export async function getBrand(id) {
  return brands.get(id) || null;
}

export async function saveBrand(id, data) {
  // id валидируется роутом (zod), не из сырого SQL
  brands.set(id, { id, ...data });
  return brands.get(id);
}

export async function getModels(brandId) {
  const b = brands.get(brandId);
  return b?.models || [];
}

/** Цена ТОЛЬКО с сервера — клиентская цена игнорируется */
export function serverPriceForModel(brandId, modelId) {
  const b = brands.get(brandId);
  const m = (b?.models || []).find((x) => x.id === modelId);
  if (!m) return null;
  // цена хранится на сервере в копейках/центах
  return typeof m.priceCents === "number" ? m.priceCents : null;
}

export async function seedDemo() {
  if (brands.size) return false;
  const demo = [
    {
      id: "toyota",
      name: "Toyota",
      country: "Япония",
      models: [
        { id: "camry", name: "Camry", years: "2017–2024", priceCents: 0 },
        { id: "rav4", name: "RAV4", years: "2018–2024", priceCents: 0 },
      ],
    },
    {
      id: "nissan",
      name: "Nissan",
      country: "Япония",
      models: [{ id: "note-e11", name: "Note E11", years: "2005–2013", priceCents: 0 }],
    },
  ];
  for (const b of demo) await saveBrand(b.id, b);
  return true;
}
