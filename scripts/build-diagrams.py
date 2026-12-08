"""Генерация схем для документации: docs/architecture.(svg|png) и docs/pipeline.(svg|png).

Запуск: python scripts/build-diagrams.py   (нужен matplotlib)
Координаты заданы в условных единицах: 100 единиц = 1 дюйм, поэтому размеры шрифтов предсказуемы.
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch

OUT = Path(__file__).resolve().parent.parent / "docs"
OUT.mkdir(exist_ok=True)
plt.rcParams["font.family"] = "DejaVu Sans"

INK, MUTED, EVENT = "#1a2233", "#5b6478", "#c06a00"
LAYER = {
    "app": ("#e8effb", "#2453a6"),
    "widgets": ("#efe9fb", "#6b4fb8"),
    "features": ("#e3f5ee", "#1f9d74"),
    "entities": ("#fdf3dc", "#b97c0b"),
    "shared": ("#eef1f5", "#5b6478"),
    "mock": ("#fbe9e9", "#c0392b"),
}


def canvas(w, h):
    fig, ax = plt.subplots(figsize=(w / 100, h / 100), dpi=200)
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.set_aspect("equal")
    ax.axis("off")
    fig.subplots_adjust(0, 0, 1, 1)
    return fig, ax


def box(ax, x, y, w, h, title, lines=(), layer="shared", ts=10.5, ls=8.3, lh=17, mono=False):
    fill, edge = LAYER[layer]
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0,rounding_size=8", fc=fill, ec=edge, lw=1.4))
    ax.text(x + w / 2, y + h - 11, title, ha="center", va="top", fontsize=ts, color=INK, weight="bold")
    for i, line in enumerate(lines):
        ax.text(x + w / 2, y + h - 36 - i * lh, line, ha="center", va="top", fontsize=ls, color=MUTED,
                family="DejaVu Sans Mono" if mono else "DejaVu Sans")


def band(ax, x, y, w, h, label, layer):
    _, edge = LAYER[layer]
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0,rounding_size=10", fc="white", ec=edge, lw=1.1, ls=(0, (5, 3))))
    ax.text(x + 12, y + h - 7, label, ha="left", va="top", fontsize=9.3, color=edge, weight="bold")


def arrow(ax, a, b, color=INK, ls="-", lw=1.4, rad=0.0, style="-|>"):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle=style, mutation_scale=13, color=color, lw=lw, ls=ls, connectionstyle=f"arc3,rad={rad}", shrinkA=0, shrinkB=0))


def row(ax, x0, y, w, h, gap, items, layer, **kw):
    centers = {}
    for i, (name, lines) in enumerate(items):
        x = x0 + i * (w + gap)
        box(ax, x, y, w, h, name, lines, layer, **kw)
        centers[name] = (x, y, w, h)
    return centers


def architecture():
    fig, ax = canvas(1500, 1010)
    ax.text(750, 995, "Chronicle Studio — модульная архитектура фронтенда (React + Redux Toolkit, feature-based)", ha="center", va="top", fontsize=15, weight="bold", color=INK)
    ax.text(750, 968, "Зависимости направлены только вниз: app → widgets → features → entities → shared. Фичи не импортируют друг друга (проверяется ESLint).",
            ha="center", va="top", fontsize=9.8, color=MUTED)

    L, W = 50, 1050  # левая колонка: слои приложения
    # вертикальная стрелка направления зависимостей
    arrow(ax, (24, 925), (24, 120), color=MUTED, lw=1.6)
    ax.text(14, 520, "направление зависимостей", rotation=90, ha="center", va="center", fontsize=8.5, color=MUTED)

    band(ax, L, 805, W, 130, "app — композиция и инфраструктура", "app")
    row(ax, L + 15, 815, 334, 92, 14, [
        ("store", ["configureStore + RTK Query middleware", "listener middleware: связывание фич", "persistence: токен и настройки"]),
        ("router", ["createBrowserRouter", "lazy-загрузка: dashboard, sources", "RequireAuth / RequireAdmin"]),
        ("providers", ["ThemeSync, SessionBootstrap", "mockBridge: настройки → mock API", "границы ошибок маршрутов"]),
    ], "app")

    band(ax, L, 700, W, 92, "widgets — компоновка фич в каркас страницы", "widgets")
    box(ax, L + 160, 710, 730, 58, "AppShell", ["навигация · AsOfControl · NotificationBell · UserMenu · ToastViewport · <Outlet/>"], "widgets")

    band(ax, L, 485, W, 202, "features — независимые функциональные модули: api · model · lib · ui · index.ts (Container → Presenter)", "features")
    feats = row(ax, L + 15, 555, 159, 100, 14, [
        ("auth", ["вход, профиль,", "guards, UserMenu"]),
        ("dashboard", ["KPI, графики,", "деградация базы"]),
        ("verification", ["конвейер проверки:", "retrieve→verify→save"]),
        ("sources", ["каталог, карточка,", "CRUD, таймлайн"]),
        ("notifications", ["уведомления, тосты,", "слушатели событий"]),
        ("settings", ["дата оценки, политика,", "тема, имитация сети"]),
    ], "features", ts=10, ls=8)
    # доменные события: verification / sources → notifications
    def bottom(name, dx=0):
        x, y, w, _ = feats[name]
        return (x + w / 2 + dx, y)
    arrow(ax, bottom("verification"), bottom("notifications", -20), color=EVENT, ls=(0, (4, 2)), rad=0.32)
    arrow(ax, bottom("sources"), bottom("notifications", 10), color=EVENT, ls=(0, (4, 2)), rad=0.5)
    ax.text(640, 500, "доменные события (shared/model/events) → listener middleware", ha="center", va="center", fontsize=8.2, color=EVENT,
            bbox=dict(fc="white", ec=EVENT, lw=0.8, boxstyle="round,pad=0.3"))

    band(ax, L, 290, W, 182, "entities — доменная модель, общая для нескольких фич", "entities")
    row(ax, L + 15, 300, 246, 140, 12, [
        ("source", ["модель Source + временные поля", "verifyTemporal() — метод проверки", "findReplacement, StatusBadge", "getSources / getSource"]),
        ("verification-run", ["снимок проверки", "RunCandidate, RunSummary", "getRuns / getRun"]),
        ("session", ["sessionSlice (автомат статусов)", "login / restore / logout", "createAsyncThunk"]),
        ("settings", ["settingsSlice", "asOf (valid time), top-k", "политика, строгий режим, тема"]),
    ], "entities")

    band(ax, L, 115, W, 162, "shared — инфраструктура без бизнес-логики", "shared")
    shared = row(ax, L + 15, 125, 246, 120, 12, [
        ("api", ["baseApi (RTK Query)", "injectEndpoints, теги кэша", "401 → событие authExpired"]),
        ("model", ["типизированные хуки", "доменные события", "AppStartListening"]),
        ("ui", ["Button, Card, QueryState", "Fields, ConfirmDialog", "StatTile, Skeleton"]),
        ("lib / config", ["даты, склонения, поиск", "useDebouncedValue", "env (VITE_*)"]),
    ], "shared")

    # Mock REST API
    MX, MW = 1135, 345
    box(ax, MX, 300, MW, 635, "Mock REST API (MSW)", [], "mock", ts=11.5)
    endpoints = ["POST  /api/auth/login", "GET|PATCH  /api/users/me", "GET  /api/sources[/:id]", "POST|PATCH|DELETE  /api/sources",
                 "POST  /api/rag/retrieve", "GET|POST  /api/verification-runs", "GET|POST|PATCH  /api/notifications", "POST  /api/demo/reset"]
    for i, e in enumerate(endpoints):
        ax.text(MX + 18, 885 - i * 34, e, fontsize=8, family="DejaVu Sans Mono", color=INK, va="top")
    notes = ["in-memory БД + localStorage", "задержка и сбои 503", "настраиваются в интерфейсе", "", "в тестах — msw/node:", "тот же код обработчиков", "", "VITE_USE_MOCKS=false →", "реальный REST API"]
    for i, n in enumerate(notes):
        ax.text(MX + MW / 2, 570 - i * 26, n, ha="center", va="top", fontsize=8.6, color=MUTED)

    # HTTP: shared/api → mock API (ломаная линия под схемой)
    ax_, ay, aw, _ = shared["api"]
    sx = ax_ + aw / 2
    ax.plot([sx, sx, MX + MW / 2], [125, 70, 70], color=LAYER["mock"][1], lw=1.4)
    arrow(ax, (MX + MW / 2, 70), (MX + MW / 2, 300), color=LAYER["mock"][1])
    ax.text(700, 70, "HTTP / JSON: fetchBaseQuery + Bearer-токен", ha="center", va="center", fontsize=8.6, color=LAYER["mock"][1],
            bbox=dict(fc="white", ec="none", pad=2))

    fig.savefig(OUT / "architecture.png", facecolor="white")
    fig.savefig(OUT / "architecture.svg", facecolor="white")
    plt.close(fig)


def pipeline():
    fig, ax = canvas(1500, 560)
    ax.text(750, 545, "Асинхронный конвейер проверки RAG-контекста (thunk runVerification)", ha="center", va="top", fontsize=14, weight="bold", color=INK)
    steps = [
        ("retrieving", "POST /api/rag/retrieve", ["retriever находит top-k", "кандидатов по тексту", "вопроса; время не учитывает"], "mock"),
        ("verifying", "verifyTemporal() × k", ["чистая функция на клиенте,", "O(1) на источник, без LLM;", "решение и поиск замены"], "entities"),
        ("saving", "POST /api/verification-runs", ["снимок: дата вопроса,", "кандидаты и причины,", "время проверки, мс"], "mock"),
        ("done", "verificationCompleted", ["notifications создаёт", "уведомление и тост;", "кэш Run инвалидируется"], "features"),
    ]
    w, gap, x0, y, h = 300, 60, 60, 230, 200
    for i, (phase, title, lines, layer) in enumerate(steps):
        x = x0 + i * (w + gap)
        ax.text(x + w / 2, y + h + 14, f"phase = '{phase}'", ha="center", va="bottom", fontsize=9.5, color=LAYER[layer][1], weight="bold", family="DejaVu Sans Mono")
        box(ax, x, y, w, h, title, [], layer, ts=11)
        for j, line in enumerate(lines):
            ax.text(x + w / 2, y + h - 55 - j * 30, line, ha="center", va="top", fontsize=9.6, color=MUTED)
        if i < len(steps) - 1:
            arrow(ax, (x + w + 6, y + h / 2), (x + w + gap - 6, y + h / 2), lw=2)
    lines = [
        ("current → admitted: в контекст модели   ·   uncertain → flagged: в контекст с предупреждением (в строгом режиме исключается)", INK),
        ("outdated / not_yet_valid → excluded: в промпт не попадает; для устаревшей версии предлагается действующая из той же sourceGroup", INK),
        ("Ошибка на любом этапе → rejected: phase = 'failed', failedAt = этап; кнопка «Повторить» запускает конвейер заново", LAYER["mock"][1]),
    ]
    for i, (text, color) in enumerate(lines):
        ax.text(750, 170 - i * 42, text, ha="center", va="center", fontsize=10, color=color)
    fig.savefig(OUT / "pipeline.png", facecolor="white")
    fig.savefig(OUT / "pipeline.svg", facecolor="white")
    plt.close(fig)


if __name__ == "__main__":
    architecture()
    pipeline()
    print("diagrams written to", OUT)
