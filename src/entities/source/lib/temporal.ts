import { DAY_MS, toTime } from '@/shared/lib'
import type { AssessedSource, Source, StatusCounts, TemporalAssessment, TemporalPolicy, TemporalReason, TemporalStatus } from '../model/types'

export const DEFAULT_POLICY: TemporalPolicy = { defaultReviewAfterDays: 180 }

const CONFIDENCE: Record<TemporalStatus, number> = { current: 1, uncertain: 0.35, outdated: 0, not_yet_valid: 0 }

/**
 * Лёгкий метод временной верификации (metadata-rules-v1).
 *
 * Оценивает метаданные источника на момент времени `asOf` (valid time) за O(1) без обращения к LLM
 * и без анализа текста. Порядок правил:
 *  1. публикация или начало действия позже asOf → not_yet_valid;
 *  2. наступили validUntil (исключительная граница), supersededAt или retractedAt → outdated
 *     (все сработавшие причины возвращаются вместе);
 *  3. нет проверки на дату asOf или она старше политики → uncertain
 *     (старость сама по себе не доказывает устаревание);
 *  4. иначе → current.
 */
export function verifyTemporal(source: Source, asOf: string, policy: TemporalPolicy = DEFAULT_POLICY): TemporalAssessment {
  const at = toTime(asOf)
  if (at === null) throw new TypeError('Некорректная дата оценки')
  const reasons: TemporalReason[] = []
  const reviewWindow = source.reviewAfterDays ?? policy.defaultReviewAfterDays
  const verified = toTime(source.verifiedAt)
  const reviewAgeDays = verified !== null && verified <= at ? Math.floor((at - verified) / DAY_MS) : null
  const daysUntilReview = reviewAgeDays === null ? null : reviewWindow - reviewAgeDays
  const result = (status: TemporalStatus): TemporalAssessment => ({
    status,
    confidence: CONFIDENCE[status],
    asOf: new Date(at).toISOString(),
    reasons,
    method: 'metadata-rules-v1',
    reviewAgeDays,
    daysUntilReview,
  })

  const published = toTime(source.publishedAt)
  const validFrom = toTime(source.validFrom)
  if (published !== null && published > at) {
    reasons.push({ code: 'not_published', message: 'На дату оценки источник ещё не был опубликован.' })
  }
  if (validFrom !== null && validFrom > at) {
    reasons.push({ code: 'not_yet_valid', message: 'Интервал действия источника на дату оценки ещё не начался.' })
  }
  if (reasons.length) return result('not_yet_valid')

  const invalidating: [keyof Source, TemporalReason][] = [
    ['validUntil', { code: 'validity_ended', message: 'Явный интервал действия источника закончился.' }],
    ['supersededAt', { code: 'superseded', message: 'На дату оценки действует более новая версия документа.' }],
    ['retractedAt', { code: 'retracted', message: 'Источник отозван на дату оценки или раньше.' }],
  ]
  for (const [field, reason] of invalidating) {
    const t = toTime(source[field] as string | null)
    if (t !== null && t <= at) reasons.push(reason)
  }
  if (reasons.length) return result('outdated')

  if (reviewAgeDays === null) {
    reasons.push({ code: 'never_verified', message: 'На дату оценки нет записанной проверки: актуальность фактов неизвестна.' })
    return result('uncertain')
  }
  if (reviewAgeDays > reviewWindow) {
    reasons.push({
      code: 'review_overdue',
      message: `Последней проверке ${reviewAgeDays} дн., это больше политики (${reviewWindow} дн.). Возраст сам по себе не доказывает устаревание.`,
    })
    return result('uncertain')
  }
  reasons.push({ code: 'checks_passed', message: 'Явных признаков временной недействительности нет, проверка в пределах политики.' })
  return result('current')
}

/** Исключается ли источник из контекста LLM. В строгом режиме исключаются и неопределённые. */
export const isExcluded = (status: TemporalStatus, strict = false) =>
  status === 'outdated' || status === 'not_yet_valid' || (strict && status === 'uncertain')

export function assessSources(sources: Source[], asOf: string, policy: TemporalPolicy = DEFAULT_POLICY): AssessedSource[] {
  return sources.map((source) => ({ ...source, assessment: verifyTemporal(source, asOf, policy) }))
}

export function countStatuses(items: { assessment: TemporalAssessment }[] | { status: TemporalStatus }[]): StatusCounts {
  const counts: StatusCounts = { current: 0, uncertain: 0, outdated: 0, not_yet_valid: 0 }
  for (const item of items) {
    const status = 'assessment' in item ? item.assessment.status : item.status
    counts[status] += 1
  }
  return counts
}

/**
 * Актуальная замена для исключённой версии: источник той же группы версий,
 * который не исключается на дату asOf (в строгом режиме — и не «uncertain»);
 * из нескольких — опубликованный позже всех.
 * `candidates` может быть всем каталогом или заранее отобранной группой версий —
 * второе даёт O(g) вместо O(N) на вызов (см. screenCandidates).
 */
export function findReplacement(
  source: Source,
  candidates: Source[],
  asOf: string,
  policy: TemporalPolicy = DEFAULT_POLICY,
  strict = false,
): Source | null {
  if (!source.sourceGroup) return null
  const options = candidates
    .filter((s) => s.id !== source.id && s.sourceGroup === source.sourceGroup)
    .filter((s) => !isExcluded(verifyTemporal(s, asOf, policy).status, strict))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  return options[0] ?? null
}
