# Структура проекта

```
chronicle-studio/
├── index.html                  точка входа HTML
├── package.json                зависимости и скрипты
├── vite.config.ts              сборка, алиас @ → src, разбиение на чанки, настройки Vitest
├── tsconfig*.json              строгий TypeScript (strict, noUnused*, verbatimModuleSyntax)
├── eslint.config.js            линтер + правила архитектурных границ между слоями
├── .env.example                VITE_USE_MOCKS, VITE_API_URL
├── public/
│   ├── mockServiceWorker.js    Service Worker библиотеки MSW (генерируется, не редактируется)
│   └── favicon.svg
├── scripts/build-diagrams.py   генерация схем в docs/
├── docs/                       документация, схемы, скриншоты, отчёт
└── src/
    ├── main.tsx                запуск: mock API (если включён) → рендер <App/>
    ├── app/                    слой приложения
    ├── widgets/                виджеты
    ├── features/               функциональные модули
    ├── entities/               доменные сущности
    ├── shared/                 общая инфраструктура
    ├── mocks/                  mock REST API
    └── test/                   настройка и интеграционные тесты
```

## src/app — композиция

| Файл | Назначение |
|---|---|
| `App.tsx` | Provider стора, ThemeSync, SessionBootstrap, RouterProvider |
| `store/store.ts` | `rootReducer`, фабрика `createAppStore()` (одна для приложения и тестов), listener middleware, регистрация слушателей фич, типы `RootState` и `AppDispatch` |
| `store/persistence.ts` | что сохраняется в `localStorage`: токен и настройки |
| `router/router.tsx` | дерево маршрутов, гарды, ленивая загрузка dashboard и sources, границы ошибок |
| `providers/ThemeSync.tsx` | применяет тему (light/dark/system) к `<html data-theme>` |
| `providers/SessionBootstrap.tsx` | при старте проверяет сохранённый токен (`restoreSession`) |
| `providers/mockBridge.ts` | передаёт настройки задержки и сбоев в mock API |
| `pages/*` | загрузка раздела, 404, страница ошибки маршрута |
| `styles/global.css` | дизайн-токены (CSS-переменные), светлая и тёмная темы, адаптивная вёрстка |

## src/widgets

| Файл | Назначение |
|---|---|
| `app-shell/AppShell.tsx` | боковая навигация, шапка (дата оценки, уведомления, пользователь), мобильное меню, `<Outlet/>`, тосты |

## src/features — функциональные модули

У каждого модуля есть `index.ts`: это его публичный API, и только его могут импортировать другие слои.

### auth — аутентификация и профиль

| Файл | Роль |
|---|---|
| `ui/LoginPage.tsx` | контейнер: вход, демо-аккаунты, редирект после входа |
| `ui/LoginForm.tsx` | презентер: поля и валидация |
| `ui/RequireAuth.tsx` | гарды `RequireAuth` и `RequireAdmin` |
| `ui/ProfilePage.tsx` | редактирование имени и интересов (интересы задают очередь на проверку на дашборде) |
| `ui/UserMenu.tsx` | аватар, роль, выход |
| `api/profileApi.ts` | `PATCH /users/me` с обновлением сессии |

### verification — проверка RAG-контекста

| Файл | Роль |
|---|---|
| `api/verificationApi.ts` | `retrieveCandidates`, `saveRun` |
| `lib/screenCandidates.ts` | временной скрининг кандидатов: решение, замена, сводка |
| `lib/examples.ts` | примеры вопросов |
| `model/verificationSlice.ts` | черновик вопроса, фазы конвейера, thunk `runVerification` |
| `ui/VerificationPage.tsx` | контейнер страницы проверки |
| `ui/QueryForm.tsx`, `PipelineSteps.tsx`, `RunResult.tsx` | презентеры |
| `ui/RunHistory.tsx`, `RunDetailsPage.tsx` | история и сохранённые снимки |

### sources — база знаний

| Файл | Роль |
|---|---|
| `api/sourceMutations.ts` | create, update (оптимистично), delete + событие `sourceChanged` |
| `lib/filterSources.ts` | поиск, фильтрация, сортировка |
| `lib/sourceForm.ts` | значения формы ↔ доменная модель, клиентская валидация |
| `model/useSourceFilters.ts` | фильтры в URL |
| `ui/SourcesPage.tsx` | контейнер каталога |
| `ui/SourceFilters.tsx`, `SourcesTable.tsx` | презентеры каталога |
| `ui/SourceDetailsPage.tsx` | карточка: оценка, метаданные, таймлайн, версии, действия администратора |
| `ui/ValidityTimeline.tsx` | SVG-таймлайн жизненного цикла |
| `ui/SourceEditorPage.tsx`, `SourceForm.tsx` | создание и редактирование |

### dashboard — аналитика

| Файл | Роль |
|---|---|
| `lib/analytics.ts` | `statusTimeline`, `byCategory`, `reviewQueue` (с учётом интересов пользователя), `runStats` |
| `ui/DashboardPage.tsx` | контейнер |
| `ui/Charts.tsx` | донат, график с областями, столбчатая диаграмма (Recharts) |

### notifications — уведомления

| Файл | Роль |
|---|---|
| `api/notificationsApi.ts` | список, создание, прочтение (оптимистично), удаление |
| `model/listeners.ts` | подписки на доменные события и глобальные ошибки мутаций |
| `model/toastSlice.ts` | всплывающие сообщения |
| `ui/NotificationBell.tsx`, `NotificationsPage.tsx`, `ToastViewport.tsx` | UI |

### settings — настройки

| Файл | Роль |
|---|---|
| `ui/SettingsPage.tsx` | параметры метода, тема, имитация сети, сброс демо-данных |
| `ui/AsOfControl.tsx` | «машина времени» в шапке |
| `ui/NumberSettingField.tsx` | числовое поле, которое применяет значение после завершения ввода |
| `api/demoApi.ts` | `POST /demo/reset` |

## src/entities — доменные сущности

| Модуль | Содержимое |
|---|---|
| `source` | типы `Source`, `TemporalAssessment`; **`lib/temporal.ts` — метод `verifyTemporal`**, `findReplacement`, `countStatuses`; `lib/reviewDue.ts` — подпись и сортировка по сроку проверки; подписи статусов; `StatusBadge`, `ReasonList`; запросы `getSources`/`getSource`; хук `useAssessedSources` |
| `verification-run` | типы снимка проверки; запросы `getRuns`/`getRun` |
| `session` | `sessionSlice`, thunks `login`/`restoreSession`/`logout`, селекторы |
| `settings` | `settingsSlice`: `asOf`, политика, top-k, строгий режим, тема, сеть; селекторы |

## src/shared — инфраструктура

| Папка | Содержимое |
|---|---|
| `api/` | `baseApi` (RTK Query, токен, 401 → `authExpired`), `requestJson` для thunk-ов, нормализация ошибок |
| `model/` | типизированные хуки, `AppStartListening`, доменные события |
| `ui/` | Button, Card, QueryState, Skeleton/Spinner, ErrorState/EmptyState, PageHeader, StatTile, поля форм, Toggle, ConfirmDialog |
| `lib/` | даты (UTC, valid time), склонения, токенизация и сравнение словоформ, localStorage, хуки |
| `config/` | чтение переменных окружения |

## src/mocks — mock REST API

| Файл | Назначение |
|---|---|
| `seed.ts` | 31 синтетический источник с граничными случаями: даты задаются относительно дня создания базы; 2 демо-пользователя |
| `db.ts` | in-memory база + сохранение в `localStorage`, сброс |
| `handlers/*.ts` | обработчики эндпоинтов, серверная валидация, лексический retriever |
| `http.ts`, `control.ts` | задержка и сбои, авторизация по токену |
| `browser.ts` / `node.ts` | запуск в браузере (Service Worker) и в тестах (Node) |

## src/test

| Файл | Назначение |
|---|---|
| `setup.ts` | jest-dom, MSW-сервер, сброс базы между тестами, заглушка ResizeObserver |
| `pipeline.integration.test.ts` | конвейер через store + API |
| `optimistic.integration.test.ts` | откат оптимистичного обновления, очистка данных при выходе |
| `app.integration.test.tsx` | пользовательские сценарии через роутер |

Модульные тесты лежат рядом с кодом (`*.test.ts`).
