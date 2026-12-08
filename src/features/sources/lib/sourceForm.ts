import type { Source, SourceInput } from '@/entities/source'

/** Значения формы — строки, как их хранит DOM. Преобразование в доменную модель — отдельная функция. */
export interface SourceFormValues {
  title: string
  description: string
  category: string
  tags: string
  sourceUrl: string
  publisher: string
  version: string
  sourceGroup: string
  publishedAt: string
  validFrom: string
  validUntil: string
  verifiedAt: string
  supersededAt: string
  retractedAt: string
  reviewAfterDays: string
}

export type SourceFormErrors = Partial<Record<keyof SourceFormValues, string>>

const day = (iso: string | null) => (iso ? iso.slice(0, 10) : '')
const isoOrNull = (value: string) => (value ? `${value}T00:00:00.000Z` : null)

export const emptySourceForm = (today: string): SourceFormValues => ({
  title: '',
  description: '',
  category: 'RAG',
  tags: '',
  sourceUrl: 'https://',
  publisher: '',
  version: '1.0',
  sourceGroup: '',
  publishedAt: today,
  validFrom: '',
  validUntil: '',
  verifiedAt: today,
  supersededAt: '',
  retractedAt: '',
  reviewAfterDays: '',
})

export function toFormValues(s: Source): SourceFormValues {
  return {
    title: s.title,
    description: s.description,
    category: s.category,
    tags: s.tags.join(', '),
    sourceUrl: s.sourceUrl,
    publisher: s.publisher,
    version: s.version,
    sourceGroup: s.sourceGroup ?? '',
    publishedAt: day(s.publishedAt),
    validFrom: day(s.validFrom),
    validUntil: day(s.validUntil),
    verifiedAt: day(s.verifiedAt),
    supersededAt: day(s.supersededAt),
    retractedAt: day(s.retractedAt),
    reviewAfterDays: s.reviewAfterDays === null ? '' : String(s.reviewAfterDays),
  }
}

export function toSourceInput(v: SourceFormValues): SourceInput {
  return {
    title: v.title.trim(),
    description: v.description.trim(),
    category: v.category,
    tags: v.tags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean),
    sourceUrl: v.sourceUrl.trim(),
    publisher: v.publisher.trim(),
    version: v.version.trim() || '1.0',
    sourceGroup: v.sourceGroup.trim() || null,
    publishedAt: isoOrNull(v.publishedAt)!,
    validFrom: isoOrNull(v.validFrom || v.publishedAt),
    validUntil: isoOrNull(v.validUntil),
    verifiedAt: isoOrNull(v.verifiedAt),
    supersededAt: isoOrNull(v.supersededAt),
    retractedAt: isoOrNull(v.retractedAt),
    reviewAfterDays: v.reviewAfterDays ? Number(v.reviewAfterDays) : null,
  }
}

/** Клиентская валидация (быстрая обратная связь). Сервер проверяет данные повторно. */
export function validateSourceForm(v: SourceFormValues): SourceFormErrors {
  const errors: SourceFormErrors = {}
  if (v.title.trim().length < 5) errors.title = 'Минимум 5 символов'
  if (v.title.length > 200) errors.title = 'Максимум 200 символов'
  if (v.description.trim().length < 10) errors.description = 'Опишите содержание источника (минимум 10 символов)'
  if (!v.publisher.trim()) errors.publisher = 'Укажите издателя или владельца'
  if (!/^https?:\/\/\S+\.\S+/.test(v.sourceUrl.trim())) errors.sourceUrl = 'Нужен адрес вида https://…'
  if (!v.publishedAt) errors.publishedAt = 'Обязательное поле'
  const start = v.validFrom || v.publishedAt
  if (v.validUntil && start && v.validUntil <= start) errors.validUntil = 'Окончание должно быть позже начала действия'
  if (v.supersededAt && v.publishedAt && v.supersededAt < v.publishedAt) errors.supersededAt = 'Замена не может быть раньше публикации'
  if (v.retractedAt && v.publishedAt && v.retractedAt < v.publishedAt) errors.retractedAt = 'Отзыв не может быть раньше публикации'
  if (v.verifiedAt && v.publishedAt && v.verifiedAt < v.publishedAt) errors.verifiedAt = 'Проверка не может быть раньше публикации'
  if (v.reviewAfterDays) {
    const n = Number(v.reviewAfterDays)
    if (!Number.isInteger(n) || n < 1 || n > 3650) errors.reviewAfterDays = 'Целое число от 1 до 3650'
  }
  return errors
}
