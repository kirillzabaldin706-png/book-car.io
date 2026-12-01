# Book-Car + Firebase

Проект **book-car-c97b1** подключён к:

- **Cloud Firestore** — марки и модели (`brands` / `brands/{id}/models`)
- **Realtime Database** — тест ping (`meta/lastPing`)
- **Storage** — bucket готов в конфиге (загрузка файлов можно добавить)

## Запуск

Нужен локальный сервер (модули ES):

```bash
cd book-car
python3 -m http.server 5173
```

Открой http://localhost:5173

1. **Загрузить из Firestore** — читает коллекцию `brands`
2. **Заполнить БД (seed)** — если пусто, пишет стартовый каталог
3. **Ping RTDB** — пишет/читает `meta/lastPing`

## Важно: Security Rules

Без правил запись/чтение могут быть закрыты или (в test mode) открыты всем.

### Firestore (тестовый старт, НЕ для продакшена)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;  // только для отладки!
    }
  }
}
```

Потом замени на нормальные правила (auth и т.д.).

### Realtime Database (отладка)

```
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

В консоли: Firebase → Build → Firestore / Realtime Database → Rules.

## Конфиг

Файл `js/firebase-config.js` — твои ключи с Project settings.

`databaseURL` указан как:
`https://book-car-c97b1-default-rtdb.europe-west1.firebasedatabase.app`

Если в консоли другой регион URL — поправь одну строку в `firebase-config.js`.

## Безопасность

- Web **apiKey** в клиенте — нормально для Firebase.
- **Не** клади в сайт service account JSON и private key.
- Для продакшена: Authentication + строгие Rules.
