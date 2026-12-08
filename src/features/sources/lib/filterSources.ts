import { compareByReviewDue } from '@/entities/source'
import type { AssessedSource, TemporalStatus } from '@/entities/source'
import { tokenize, wordsMatch } from '@/shared/lib'

export type SourceSort = 'title' | 'published' | 'review' | 'status'

export interface SourceFilters {
  q: string
  statuses: TemporalStatus[]
  category: string
  sort: SourceSort
}

const STATUS_RANK: Record<TemporalStatus, number> = { outdated: 0, not_yet_valid: 1, uncertain: 2, current: 3 }

/** Чистая функция фильтрации и сортировки: легко тестируется и не зависит от React. */
export function filterSources(items: AssessedSource[], f: SourceFilters): AssessedSource[] {
  const tokens = tokenize(f.q)
  const filtered = items.filter((s) => {
    if (f.statuses.length && !f.statuses.includes(s.assessment.status)) return false
    if (f.category && s.category !== f.category) return false
    if (!tokens.length) return true
    const words = tokenize(`${s.title} ${s.description} ${s.tags.join(' ')} ${s.version}`)
    return tokens.every((t) => words.some((w) => wordsMatch(w, t)))
  })
  const compare: Record<SourceSort, (a: AssessedSource, b: AssessedSource) => number> = {
    title: (a, b) => a.title.localeCompare(b.title, 'ru'),
    published: (a, b) => b.publishedAt.localeCompare(a.publishedAt),
    review: compareByReviewDue,
    status: (a, b) => STATUS_RANK[a.assessment.status] - STATUS_RANK[b.assessment.status] || a.title.localeCompare(b.title, 'ru'),
  }
  return [...filtered].sort(compare[f.sort])
}
