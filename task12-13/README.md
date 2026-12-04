# Лабораторные 12–13 — Zen Money на Next.js

Zen Money перенесён на Next.js (App Router, JavaScript). Бэкенд из лабораторной 10–11 (Express + SQLite) теперь работает в `app/api/` как Route Handlers.
Запуск (нужен Node.js 22.12+): `npm install`, затем `npm run dev` и открыть http://localhost:3000. Production-сборка: `npm run build` и `npm start`.
База `database.sqlite` создаётся сама в корне проекта при первом запросе к API. Вместе с ней добавляются стартовые категории «Еда», «Зарплата» и «Транспорт». В git файл базы не попадает (`.gitignore`).

- Репозиторий: <ссылка на GitHub>
- Деплой: <ссылка на Vercel>

## Структура

| Путь | Что делает |
|---|---|
| `app/page.js` | список операций, сводка «Доходы / Расходы / Баланс», фильтры, удаление |
| `app/add/page.js` | форма добавления операции и создание категории |
| `app/transaction/[id]/page.js` | динамический роут: подробности операции, редактирование (PUT), удаление |
| `app/api/categories/route.js` | `GET`, `POST` |
| `app/api/transactions/route.js` | `GET` (фильтры из `searchParams` → SQL `WHERE`), `POST` |
| `app/api/transactions/[id]/route.js` | `GET`, `PUT`, `DELETE` |
| `lib/db.js` | одно подключение к SQLite (`better-sqlite3`), создание таблиц; импортируется всеми route handlers |
| `lib/repository.js`, `lib/validation.js` | SQL-запросы и серверная валидация из лабораторной 10–11 |
| `lib/http.js` | общий `try/catch` (ответ 500) и разбор JSON-тела (ответ 400) |
| `lib/api.js` | клиентские `fetch`-запросы к `/api/...` по относительным путям |
| `components/` | `Nav` (ссылки `next/link`), `Summary`, `Filters`, `TransactionList`, `TransactionForm`, `CategoryForm` |

Страницы, которые обращаются к API, — клиентские компоненты (`"use client"`), потому что в них используются `useState`, `useEffect` и обработчики событий. В `localStorage` сохраняется только последний фильтр, операции хранятся в SQLite.

## CSR, SSR, SSG в этом проекте

CSR (Client-Side Rendering): страница собирается в браузере, данные запрашиваются уже после загрузки JS. Так устроены все три страницы: они делают `fetch('/api/...')` в `useEffect`. SSR (Server-Side Rendering) — HTML с данными собирается на сервере при каждом запросе. Так можно было бы рендерить список операций на сервере, напрямую читая SQLite. SSG (Static Site Generation) — HTML собирается один раз при `next build`. Каркас наших страниц (шапка, навигация, пустые формы) отдаётся статически, а данные подгружаются на клиенте.

## API routes в Next.js и Express

Сходство: и там и там обработчик получает HTTP-запрос и возвращает ответ со статусом и JSON. Логика тоже та же: валидация, SQL через `better-sqlite3`, коды 400/404/500. Отличия: в Next.js роут задаётся файлом (`app/api/transactions/[id]/route.js`) и экспортируемыми функциями `GET`/`PUT`/`DELETE`, а не вызовами `router.get(...)`. Это не отдельный процесс на порту 3001, а часть того же приложения. Поэтому `cors` и `app.listen` не нужны, а фронтенд и API деплоятся вместе.

## Деплой на Vercel

1. Запушить проект на GitHub.
2. На vercel.com: Add New → Project → выбрать репозиторий. Если проект лежит в папке `task12-13` внутри `web-course-2026`, указать её в поле **Root Directory**.
3. Deploy. Framework Preset определится как Next.js автоматически.

SQLite на Vercel: в serverless-окружении файловая система доступна для записи только в `/tmp`. Поэтому на Vercel `lib/db.js` создаёт базу в `/tmp/database.sqlite`. Добавленные операции живут, пока жив конкретный экземпляр функции. После нового деплоя или «холодного» старта база создаётся заново, остаются только стартовые категории.
Наблюдение на практике: <заполнить после деплоя — пропадали ли данные через некоторое время / после редеплоя>.
