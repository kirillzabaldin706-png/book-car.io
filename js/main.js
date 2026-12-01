import {
  listBrands,
  listModels,
  seedIfEmpty,
  rtdbSet,
  rtdbGet,
} from "./firebase-app.js";
import { SEED_BRANDS } from "./seed-data.js";

const statusEl = document.getElementById("status");
const brandsEl = document.getElementById("brands");
const modelsEl = document.getElementById("models");
const hintEl = document.getElementById("hint");
const rtdbOut = document.getElementById("rtdb-out");

function setStatus(text, ok) {
  statusEl.textContent = text;
  statusEl.className = "status " + (ok ? "ok" : "err");
}

async function loadBrands() {
  brandsEl.textContent = "Загрузка…";
  try {
    const brands = await listBrands();
    setStatus("Firestore OK · " + brands.length + " марок", true);
    hintEl.textContent = brands.length
      ? "Данные из коллекции brands"
      : "Коллекция пуста — нажми «Заполнить БД»";
    if (!brands.length) {
      brandsEl.innerHTML = `<div class="empty">Пусто. Нажми «Заполнить БД (seed)»</div>`;
      return;
    }
    brandsEl.innerHTML = brands
      .map(
        (b) => `<button type="button" class="card" data-id="${b.id}">
        <strong>${b.name || b.id}</strong>
        <span>${b.country || ""}</span>
      </button>`
      )
      .join("");
    brandsEl.querySelectorAll("[data-id]").forEach((btn) => {
      btn.addEventListener("click", () => loadModels(btn.dataset.id, btn.querySelector("strong").textContent));
    });
  } catch (e) {
    console.error(e);
    setStatus("Ошибка Firestore", false);
    brandsEl.innerHTML = `<div class="empty err-box">${escapeHtml(e.message)}<br/><br/>Проверь: 1) Firestore создан 2) Rules разрешают read/write для теста</div>`;
  }
}

async function loadModels(brandId, brandName) {
  modelsEl.textContent = "Загрузка моделей…";
  try {
    const models = await listModels(brandId);
    modelsEl.innerHTML = models.length
      ? models
          .map(
            (m) => `<div class="card">
          <strong>${m.name || m.id}</strong>
          <span>${m.years || ""} · ${m.engine || ""}</span>
        </div>`
          )
          .join("")
      : `<div class="empty">Нет моделей у ${brandName}</div>`;
  } catch (e) {
    modelsEl.innerHTML = `<div class="empty err-box">${escapeHtml(e.message)}</div>`;
  }
}

async function seed() {
  hintEl.textContent = "Пишем seed в Firestore…";
  try {
    const res = await seedIfEmpty(SEED_BRANDS);
    hintEl.textContent = res.seeded
      ? `Записано марок: ${res.count}`
      : `Уже есть данные (${res.count}), seed пропущен`;
    await loadBrands();
  } catch (e) {
    console.error(e);
    hintEl.textContent = "Seed ошибка: " + e.message;
    setStatus("Ошибка записи", false);
  }
}

async function pingRtdb() {
  const path = "meta/lastPing";
  const payload = { at: new Date().toISOString(), from: "book-car-web" };
  try {
    await rtdbSet(path, payload);
    const val = await rtdbGet(path);
    rtdbOut.textContent = JSON.stringify(val, null, 2);
    setStatus("RTDB OK", true);
  } catch (e) {
    rtdbOut.textContent = e.message;
    setStatus("Ошибка RTDB", false);
  }
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

document.getElementById("btn-load").addEventListener("click", loadBrands);
document.getElementById("btn-seed").addEventListener("click", seed);
document.getElementById("btn-ping").addEventListener("click", pingRtdb);

// авто-попытка чтения при открытии
loadBrands();
