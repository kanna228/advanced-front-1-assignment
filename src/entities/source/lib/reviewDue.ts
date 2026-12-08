import type { AssessedSource } from '../model/types'

/** Подпись срока следующей проверки — одна формулировка для каталога и дашборда. */
export function formatReviewDue(s: AssessedSource): string {
  const { daysUntilReview, status } = s.assessment
  if (status === 'outdated' || status === 'not_yet_valid') return '—'
  if (daysUntilReview === null) return 'не проверялся'
  if (daysUntilReview < 0) return `просрочена на ${-daysUntilReview} дн.`
  return `через ${daysUntilReview} дн.`
}

/** Сортировка «сначала самые срочные»: непроверенные, затем просроченные, затем по оставшимся дням. */
export const compareByReviewDue = (a: AssessedSource, b: AssessedSource) =>
  (a.assessment.daysUntilReview ?? -Infinity) - (b.assessment.daysUntilReview ?? -Infinity)
