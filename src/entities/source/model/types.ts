/** Источник знаний (версия документа) в базе знаний RAG-системы с временными метаданными. */
export interface Source {
  id: string
  title: string
  description: string
  category: string
  tags: string[]
  sourceUrl: string
  publisher: string
  version: string
  /** Группа версий одного документа: по ней ищется актуальная замена. */
  sourceGroup: string | null
  publishedAt: string
  /** Начало интервала действия (включительно). */
  validFrom: string | null
  /** Конец интервала действия (НЕ включительно). */
  validUntil: string | null
  /** Дата последней ручной/автоматической проверки актуальности. */
  verifiedAt: string | null
  /** Дата, с которой действует новая версия. */
  supersededAt: string | null
  retractedAt: string | null
  /** Через сколько дней проверка считается устаревшей; null — политика по умолчанию. */
  reviewAfterDays: number | null
  createdAt: string
  updatedAt: string
}

export type SourceInput = Omit<Source, 'id' | 'createdAt' | 'updatedAt'>

export type TemporalStatus = 'current' | 'uncertain' | 'outdated' | 'not_yet_valid'

export type ReasonCode =
  | 'not_published'
  | 'not_yet_valid'
  | 'validity_ended'
  | 'superseded'
  | 'retracted'
  | 'never_verified'
  | 'review_overdue'
  | 'checks_passed'

export interface TemporalReason {
  code: ReasonCode
  message: string
}

export interface TemporalPolicy {
  /** Срок годности проверки для источников без собственного reviewAfterDays. */
  defaultReviewAfterDays: number
}

export interface TemporalAssessment {
  status: TemporalStatus
  /** Временная уверенность: 1 — current, 0.35 — uncertain, 0 — исключён. Не вероятность истинности. */
  confidence: number
  asOf: string
  reasons: TemporalReason[]
  method: 'metadata-rules-v1'
  /** Возраст последней проверки в днях на дату оценки (null, если проверки не было). */
  reviewAgeDays: number | null
  /** Сколько дней осталось до истечения политики проверки (отрицательно — просрочено). */
  daysUntilReview: number | null
}

export interface AssessedSource extends Source {
  assessment: TemporalAssessment
}

export type StatusCounts = Record<TemporalStatus, number>
