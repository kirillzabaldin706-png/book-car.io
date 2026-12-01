# Security audit — Book-Car Secure

Дата: 2026-12-01  
Объект: рефакторинг с клиентского Firebase на server-side API.

## 1. Что было не так (старый book-car)

| Проблема | Риск | Статус |
|----------|------|--------|
| Firebase apiKey / appId / senderId в браузере | Ключи утекли в чат и zip; при открытых Rules — полный доступ к данным | **Исправлено**: клиент без секретов; старые ключи **редacted** |
| Rules `allow read,write: if true` | Любой в интернете читает/пишет БД | Не использовать; только сервер + Admin SDK + строгие Rules |
| Нет серверной валидации | Подмена полей форм | **Zod на сервере** |
| Пароли (если бы были) | — | **bcrypt cost 12** |
| Нет CSRF | Подделка запросов с другого сайта | **Double-submit CSRF** |
| Нет rate limit | Брутфорс логина | **express-rate-limit** на login/register/orders/upload |
| XSS | Если вставлять HTML из API | JSON + escapeHtml на сервере, CSP |
| CORS * | Чужие сайты бьют в API | **CORS_ORIGIN только свой домен** |
| Админка в меню | Легко найти | Скрытый path + 404 для не-админов |
| Цена с клиента | Подмена суммы | **serverPriceForModel**, clientPrice игнорируется |
| Файлы без фильтра | Malware upload | MIME whitelist + 2MB |
| Debug/stack на проде | Утечка путей | errorHandler без stack в production |

## 2. «Попытка взлома» (локальный threat model, не атака чужого Firebase)

Проверено по коду/архитектуре:

1. **Утащить ключи из public/** — нет firebase config, нет .env.  
2. **Логин без CSRF** — 403 csrf_rejected.  
3. **Подставить priceCents в заказе** — сервер пересчитывает.  
4. **Залить .exe** — fileFilter отклоняет.  
5. **SQL injection** — сырого SQL нет; при Postgres только `$1` параметры (зафиксировано в db.js).  
6. **Угадать /api/admin** — путь нестандартный + без admin session 404.  
7. **XSS через имя марки** — escapeHtml + CSP script-src 'self'.  
8. **Брутфорс** — 20 попыток / 15 мин на auth.

Остаточные риски (нужно на проде):

- Поставить **реальный** ADMIN_PASSWORD_HASH и SESSION_SECRET.  
- HTTPS терминация (nginx/caddy) + HSTS уже в helmet при production.  
- Заменить in-memory users/brands на Postgres/Firestore **Admin SDK** только на сервере.  
- Ротировать все ключи, которые светились в переписке (Firebase Console → Project settings → перевыпуск).  
- Content-Security-Policy ужесточить, если добавите CDN.  
- CSRF library можно усилить до signed double-submit / synchronizer pattern с server store.

## 3. Что сделать тебе руками

1. В Firebase: **Restrict API key** по HTTP referrer, закрыть Rules, **не** использовать клиентский SDK для админ-операций.  
2. Создать **service account**, файл только в `secrets/` на сервере (в .gitignore).  
3. `cp .env.example .env` и заполнить.  
4. Сгенерировать хеш админа:  
   `node -e "import('bcrypt').then(b=>b.hash('YOUR_PASSWORD',12).then(console.log))"`  
5. Прокси: nginx → node с `X-Forwarded-Proto https`.

## 4. Ротация

Ключи вида `AIzaSy...`, project `book-car-c97b1`, sender `782971757985`, строка `7211b469...` из чата считаются **скомпрометированными**. Перевыпусти в консоли Google Cloud / Firebase.
