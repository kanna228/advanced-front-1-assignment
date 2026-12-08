import type { Source } from '@/entities/source'
import type { User } from '@/entities/session'
import { addDays } from '@/shared/lib'

/**
 * Синтетические данные. Все даты задаются смещением в днях от даты создания базы (reference),
 * поэтому демонстрация воспроизводима в любой день: распределение статусов всегда одинаковое.
 * Ссылки example.org — заглушки, а не реальные источники.
 */
export interface SeedUser extends User {
  password: string
}

export const seedUsers: SeedUser[] = [
  {
    id: 'u-admin',
    email: 'admin@example.test',
    password: 'AdminDemo!2026',
    name: 'Администратор каталога',
    role: 'admin',
    interests: ['RAG', 'Нормативные документы'],
  },
  {
    id: 'u-student',
    email: 'student@example.test',
    password: 'StudentDemo!2026',
    name: 'Исследователь',
    role: 'researcher',
    interests: ['RAG', 'Временная верификация'],
  },
]

type Draft = Omit<Source, 'id' | 'createdAt' | 'updatedAt' | 'sourceUrl' | 'publisher' | 'publishedAt' | 'validFrom' | 'validUntil' | 'verifiedAt' | 'supersededAt' | 'retractedAt' | 'reviewAfterDays' | 'sourceGroup' | 'version'> & {
  key: string
  version?: string
  group?: string
  publisher?: string
  /** Смещения в днях относительно reference; null — поле пустое. */
  published: number
  validFrom?: number | null
  validUntil?: number | null
  verified?: number | null
  superseded?: number | null
  retracted?: number | null
  review?: number | null
}

const CATALOG = 'Синтетический каталог знаний'

const drafts: Draft[] = [
  // ── RAG: версии одного руководства ──────────────────────────────────────────
  { key: 'rag-guide-v1', group: 'rag-guide', version: '1.0', category: 'RAG', published: -330, verified: -120, superseded: -70,
    title: 'Руководство по настройке извлечения в RAG, версия 1',
    description: 'Ранняя конфигурация извлечения: размер чанков 1000 токенов, top-k 5, без учёта временных метаданных. Заменена версией 2.',
    tags: ['извлечение', 'чанкинг', 'конфигурация'] },
  { key: 'rag-guide-v2', group: 'rag-guide', version: '2.0', category: 'RAG', published: -70, verified: -40,
    title: 'Руководство по настройке извлечения в RAG, версия 2',
    description: 'Действующая конфигурация извлечения: гибридный поиск, размер чанков 512 токенов, атрибуция источников и проверка временных метаданных перед генерацией.',
    tags: ['извлечение', 'гибридный поиск', 'конфигурация'] },
  { key: 'rerank', category: 'RAG', published: -200, verified: -60,
    title: 'Переранжирование кандидатов кросс-энкодером',
    description: 'Как переранжирование top-k кандидатов повышает точность контекста и почему оно не заменяет проверку актуальности источников.',
    tags: ['переранжирование', 'извлечение', 'точность'] },
  { key: 'chunking', category: 'RAG', published: -420, verified: -400, review: 180,
    title: 'Стратегии разбиения документов на чанки',
    description: 'Сравнение фиксированного, рекурсивного и семантического разбиения документов для векторного поиска.',
    tags: ['чанкинг', 'векторный поиск'] },
  { key: 'rag-eval', category: 'RAG', published: -150, verified: null,
    title: 'Метрики оценки качества RAG-ответов',
    description: 'Faithfulness, context precision и context recall: как измерять качество извлечения и генерации.',
    tags: ['оценка', 'метрики', 'качество'] },
  { key: 'context-length-study', category: 'RAG', published: -260, verified: -200, retracted: -60,
    title: 'Исследование: влияние длины контекста на галлюцинации',
    description: 'Препринт об увеличении галлюцинаций при длинном контексте. Отозван авторами из-за ошибки в разметке данных.',
    tags: ['галлюцинации', 'контекст', 'исследование'] },
  { key: 'citations', category: 'RAG', published: -90, verified: -85, review: 90,
    title: 'Атрибуция и цитирование источников в ответах',
    description: 'Шаблоны промптов, которые требуют от модели ссылаться на идентификаторы извлечённых фрагментов.',
    tags: ['атрибуция', 'цитирование', 'промпты'] },

  // ── Временная верификация ───────────────────────────────────────────────────
  { key: 'temporal-checklist', category: 'Временная верификация', published: -320, verified: -30,
    title: 'Чек-лист проверки временных метаданных',
    description: 'Интервал действия, замена версии, отзыв документа и возраст последней проверки: что проверять до передачи источника в контекст модели.',
    tags: ['временная верификация', 'метаданные', 'чек-лист'] },
  { key: 'valid-time', category: 'Временная верификация', published: -500, verified: -100, review: 365,
    title: 'Valid time и transaction time в темпоральных базах данных',
    description: 'Разница между временем действия факта и временем записи. Почему дата публикации не равна дате актуальности знания.',
    tags: ['valid time', 'темпоральные данные', 'метаданные'] },
  { key: 'freshness', category: 'Временная верификация', published: -180, verified: -170, review: 180,
    title: 'Свежесть знаний в языковых моделях: обзор подходов',
    description: 'Обзор методов обновления знаний: поисковое дополнение, редактирование модели, фильтрация устаревших документов.',
    tags: ['свежесть знаний', 'обзор', 'устаревшие знания'] },
  { key: 'outdated-detect-v1', group: 'outdated-detect', version: '1.0', category: 'Временная верификация', published: -240, verified: -200, superseded: -45,
    title: 'Правила выявления устаревших фрагментов, редакция 1',
    description: 'Первая редакция правил: учитывались только дата публикации и явная дата окончания действия.',
    tags: ['устаревшие знания', 'правила', 'временная верификация'] },
  { key: 'outdated-detect-v2', group: 'outdated-detect', version: '2.0', category: 'Временная верификация', published: -45, verified: -20,
    title: 'Правила выявления устаревших фрагментов, редакция 2',
    description: 'Добавлены замена версии, отзыв и политика срока годности проверки; неизвестная актуальность отделена от доказанного устаревания.',
    tags: ['устаревшие знания', 'правила', 'временная верификация'] },
  { key: 'temporal-qa', category: 'Временная верификация', published: -60, verified: null,
    title: 'Набор вопросов, зависящих от времени, для оценки RAG',
    description: 'Черновой набор из вопросов, ответ на которые меняется со временем: ставки, версии API, составы комиссий.',
    tags: ['оценка', 'вопросы', 'датасет'] },

  // ── Языковые модели ─────────────────────────────────────────────────────────
  { key: 'embed-v1', group: 'embeddings', version: '1.0', category: 'Языковые модели', published: -600, verified: -500, superseded: -300,
    title: 'Модель эмбеддингов «Вектор-S», карточка версии 1',
    description: 'Размерность 384, контекст 512 токенов. Устаревшая версия карточки модели.',
    tags: ['эмбеддинги', 'карточка модели', 'векторный поиск'] },
  { key: 'embed-v2', group: 'embeddings', version: '2.0', category: 'Языковые модели', published: -300, verified: -150, superseded: -20,
    title: 'Модель эмбеддингов «Вектор-S», карточка версии 2',
    description: 'Размерность 768, контекст 2048 токенов, улучшенная поддержка русского языка.',
    tags: ['эмбеддинги', 'карточка модели', 'векторный поиск'] },
  { key: 'embed-v3', group: 'embeddings', version: '3.0', category: 'Языковые модели', published: -20, verified: -10,
    title: 'Модель эмбеддингов «Вектор-S», карточка версии 3',
    description: 'Размерность 1024, контекст 8192 токена, матрёшечные эмбеддинги. Действующая версия.',
    tags: ['эмбеддинги', 'карточка модели', 'векторный поиск'] },
  { key: 'llm-limits', category: 'Языковые модели', published: -400, verified: -380, review: 120,
    title: 'Ограничения контекстного окна языковых моделей',
    description: 'Справка о размерах контекстного окна и эффекте «потери середины» для длинных промптов.',
    tags: ['контекст', 'ограничения', 'промпты'] },
  { key: 'knowledge-cutoff', category: 'Языковые модели', published: -110, verified: -15,
    title: 'Дата отсечки знаний и как её учитывать',
    description: 'Почему параметрические знания модели устаревают и как RAG компенсирует дату отсечки обучения.',
    tags: ['свежесть знаний', 'дата отсечки', 'устаревшие знания'] },
  { key: 'model-roadmap', category: 'Языковые модели', published: 15, validFrom: 15, verified: null,
    title: 'Анонс: карточка модели «Вектор-S» версии 4',
    description: 'Запланированная публикация карточки следующей версии модели эмбеддингов.',
    tags: ['эмбеддинги', 'анонс'] },

  // ── Базы данных ─────────────────────────────────────────────────────────────
  { key: 'vector-index', category: 'Базы данных', published: -210, verified: -90,
    title: 'Индексы HNSW и IVF для векторного поиска',
    description: 'Параметры построения индексов, компромисс между скоростью и полнотой поиска ближайших соседей.',
    tags: ['векторный поиск', 'индексы', 'производительность'] },
  { key: 'mongo-temporal', category: 'Базы данных', published: -140, verified: -35,
    title: 'Хранение версий документов в MongoDB',
    description: 'Модель «документ на версию» с полями validFrom, validUntil и supersededAt; составные индексы для запросов на дату.',
    tags: ['mongodb', 'версии', 'метаданные'] },
  { key: 'cache-invalidation', category: 'Базы данных', published: -700, verified: null,
    title: 'Инвалидация кэша ответов RAG-системы',
    description: 'Когда сбрасывать кэш ответов при обновлении базы знаний. Проверка актуальности не проводилась.',
    tags: ['кэш', 'инвалидация', 'производительность'] },

  // ── Нормативные документы (синтетические) ───────────────────────────────────
  { key: 'pd-2025', group: 'pd-policy', version: 'ред. 2025', category: 'Нормативные документы', published: -400, validFrom: -400, validUntil: -30, verified: -60, superseded: -30,
    title: 'Положение о хранении персональных данных, редакция 2025',
    description: 'Срок хранения журналов обращений — 3 года. Действовало до вступления новой редакции.',
    tags: ['персональные данные', 'хранение', 'политика'] },
  { key: 'pd-2026', group: 'pd-policy', version: 'ред. 2026', category: 'Нормативные документы', published: -45, validFrom: -30, verified: -25,
    title: 'Положение о хранении персональных данных, редакция 2026',
    description: 'Срок хранения журналов обращений сокращён до 1 года, добавлено требование псевдонимизации.',
    tags: ['персональные данные', 'хранение', 'политика'] },
  { key: 'requests-2027', group: 'requests-policy', version: 'ред. 2027', category: 'Нормативные документы', published: -5, validFrom: 24, verified: -5,
    title: 'Регламент обработки обращений, редакция 2027',
    description: 'Утверждённая редакция регламента: срок ответа 5 рабочих дней. Вступает в силу в будущем.',
    tags: ['регламент', 'обращения', 'сроки'] },
  { key: 'requests-2024', group: 'requests-policy', version: 'ред. 2024', category: 'Нормативные документы', published: -720, validFrom: -720, validUntil: 24, verified: -50,
    title: 'Регламент обработки обращений, редакция 2024',
    description: 'Действующая редакция: срок ответа 10 рабочих дней. Будет заменена редакцией 2027.',
    tags: ['регламент', 'обращения', 'сроки'] },
  { key: 'tariffs', category: 'Нормативные документы', published: -380, validFrom: -365, validUntil: -1, verified: -100,
    title: 'Тарифы на облачные вычисления на текущий год',
    description: 'Синтетическая тарифная сетка. Интервал действия истёк вчера.',
    tags: ['тарифы', 'стоимость', 'облако'] },

  // ── Продуктовая документация ────────────────────────────────────────────────
  { key: 'api-v2', group: 'orbit-api', version: '2.4', category: 'Продуктовая документация', published: -500, verified: -200, superseded: -100,
    title: 'Справочник API сервиса «Орбита» v2',
    description: 'Эндпоинт /v2/search, авторизация по ключу в query-параметре. Заменён версией 3.',
    tags: ['api', 'справочник', 'поиск'] },
  { key: 'api-v3', group: 'orbit-api', version: '3.1', category: 'Продуктовая документация', published: -100, verified: -95, review: 60,
    title: 'Справочник API сервиса «Орбита» v3',
    description: 'Эндпоинт /v3/search, авторизация по Bearer-токену, пагинация курсором.',
    tags: ['api', 'справочник', 'поиск'] },
  { key: 'faq', category: 'Продуктовая документация', published: -30, verified: -2, review: 30,
    title: 'Частые вопросы пользователей сервиса «Орбита»',
    description: 'Ответы службы поддержки: лимиты запросов, восстановление доступа, экспорт данных.',
    tags: ['поддержка', 'лимиты', 'вопросы'] },
  { key: 'release-notes', category: 'Продуктовая документация', published: -12, verified: -12, review: 14,
    title: 'Примечания к выпуску «Орбита» 3.1',
    description: 'Новые фильтры поиска по дате, исправления ошибок пагинации, изменения лимитов.',
    tags: ['выпуск', 'изменения', 'поиск'] },
]

export function buildSeedSources(reference: string): Source[] {
  const at = (offset: number | null | undefined) => (offset === null || offset === undefined ? null : `${addDays(reference, offset)}T00:00:00.000Z`)
  const created = `${addDays(reference, -1)}T00:00:00.000Z`
  return drafts.map((d) => ({
    id: `src-${d.key}`,
    title: d.title,
    description: d.description,
    category: d.category,
    tags: d.tags,
    sourceUrl: `https://example.org/synthetic/${d.key}`,
    publisher: d.publisher ?? CATALOG,
    version: d.version ?? '1.0',
    sourceGroup: d.group ?? null,
    publishedAt: at(d.published)!,
    validFrom: at(d.validFrom === undefined ? d.published : d.validFrom),
    validUntil: at(d.validUntil),
    verifiedAt: at(d.verified),
    supersededAt: at(d.superseded),
    retractedAt: at(d.retracted),
    // Без собственного срока источник подчиняется глобальной политике из настроек
    reviewAfterDays: d.review ?? null,
    createdAt: created,
    updatedAt: created,
  }))
}
