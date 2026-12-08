import { compareByReviewDue, countStatuses, STATUS_ORDER, verifyTemporal } from '@/entities/source'
import type { AssessedSource, Source, StatusCounts, TemporalPolicy } from '@/entities/source'
import type { VerificationRun } from '@/entities/verification-run'
import { monthSeries } from '@/shared/lib'

export interface TimelinePoint extends StatusCounts {
  date: string
}

/**
 * «Деградация базы знаний»: тот же метод, применённый к нескольким датам оценки.
 * Показывает, как без обновления метаданных доля устаревших источников растёт со временем.
 */
export function statusTimeline(sources: Source[], asOf: string, policy: TemporalPolicy, months = 12): TimelinePoint[] {
  return monthSeries(asOf, months).map((date) => ({
    date,
    ...countStatuses(sources.map((s) => ({ status: verifyTemporal(s, date, policy).status }))),
  }))
}

export interface CategoryRow extends StatusCounts {
  category: string
  total: number
}

export function byCategory(items: AssessedSource[]): CategoryRow[] {
  const map = new Map<string, CategoryRow>()
  for (const item of items) {
    const row = map.get(item.category) ?? { category: item.category, total: 0, current: 0, uncertain: 0, outdated: 0, not_yet_valid: 0 }
    row[item.assessment.status] += 1
    row.total += 1
    map.set(item.category, row)
  }
  return [...map.values()].sort((a, b) => b.total - a.total)
}

/**
 * Очередь на проверку: неопределённые и те, у кого срок проверки истекает в ближайшие `horizonDays` дней.
 * Если заданы интересы пользователя, в очередь попадают только источники этих категорий.
 */
export function reviewQueue(items: AssessedSource[], interests: string[] = [], horizonDays = 30): AssessedSource[] {
  return items
    .filter((s) => !interests.length || interests.includes(s.category))
    .filter((s) => s.assessment.status === 'uncertain' || (s.assessment.status === 'current' && (s.assessment.daysUntilReview ?? Infinity) <= horizonDays))
    .sort(compareByReviewDue)
}

export interface RunStats {
  runs: number
  retrieved: number
  excluded: number
  /** Доля извлечённых кандидатов, которые были бы устаревшими без верификации. */
  excludedShare: number
  avgVerificationMs: number
  avgContextConfidence: number
}

export function runStats(runs: VerificationRun[]): RunStats {
  const retrieved = runs.reduce((s, r) => s + r.summary.retrieved, 0)
  const excluded = runs.reduce((s, r) => s + r.summary.excluded, 0)
  const avg = (f: (r: VerificationRun) => number) => (runs.length ? runs.reduce((s, r) => s + f(r), 0) / runs.length : 0)
  return {
    runs: runs.length,
    retrieved,
    excluded,
    excludedShare: retrieved ? excluded / retrieved : 0,
    avgVerificationMs: avg((r) => r.verificationMs),
    avgContextConfidence: avg((r) => r.summary.contextConfidence),
  }
}

export const statusPie = (counts: StatusCounts) => STATUS_ORDER.map((status) => ({ status, value: counts[status] })).filter((x) => x.value > 0)
