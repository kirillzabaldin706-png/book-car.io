/**
 * Клиент БЕЗ apiKey / service account.
 * Все запросы к своему origin /api/*
 */
let csrfToken = "";

async function getCsrf() {
  const r = await fetch("/api/csrf", { credentials: "include" });
  const j = await r.json();
  csrfToken = j.csrfToken;
  document.getElementById("out").textContent = "CSRF OK";
}

async function loadBrands() {
  const r = await fetch("/api/catalog/brands", { credentials: "include" });
  const j = await r.json();
  document.getElementById("out").textContent = JSON.stringify(j, null, 2);
}

document.getElementById("btn-csrf").onclick = getCsrf;
document.getElementById("btn-brands").onclick = loadBrands;

document.getElementById("reg").onsubmit = async (e) => {
  e.preventDefault();
  if (!csrfToken) await getCsrf();
  const fd = new FormData(e.target);
  const body = {
    name: fd.get("name"),
    email: fd.get("email"),
    password: fd.get("password"),
  };
  const r = await fetch("/api/auth/register", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  document.getElementById("out").textContent = JSON.stringify(j, null, 2);
};
