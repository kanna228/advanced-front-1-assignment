import { describe, expect, it } from 'vitest'
import type { Source } from '@/entities/source'
import { screenCandidates } from './screenCandidates'

const base: Source = {
  id: 'x',
  title: 't',
  description: '',
  category: 'RAG',
  tags: [],
  sourceUrl: 'https://example.org',
  publisher: 'p',
  version: '1.0',
  sourceGroup: null,
  publishedAt: '2026-01-01',
  validFrom: '2026-01-01',
  validUntil: null,
  verifiedAt: '2026-11-01',
  supersededAt: null,
  retractedAt: null,
  reviewAfterDays: 180,
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
}
const v1 = { ...base, id: 'v1', sourceGroup: 'g', supersededAt: '2026-10-01' }
const v2 = { ...base, id: 'v2', sourceGroup: 'g', version: '2.0', publishedAt: '2026-10-01', validFrom: '2026-10-01' }
const unverified = { ...base, id: 'u', verifiedAt: null }
const future = { ...base, id: 'f', publishedAt: '2027-01-01', validFrom: '2027-01-01' }
const retrieved = [v1, v2, unverified, future].map((source, i) => ({ source, score: 1 - i * 0.1 }))
const opts = { asOf: '2026-12-01', policy: { defaultReviewAfterDays: 180 }, strictMode: false }

describe('screenCandidates', () => {
  it('исключает устаревшие и ещё не действующие источники, неопределённые — помечает', () => {
    const { candidates, summary } = screenCandidates(retrieved, [v1, v2, unverified, future], opts)
    expect(candidates.map((c) => c.decision)).toEqual(['excluded', 'admitted', 'flagged', 'excluded'])
    expect(summary).toMatchObject({ retrieved: 4, admitted: 1, flagged: 1, excluded: 2 })
    expect(summary.byStatus).toEqual({ current: 1, uncertain: 1, outdated: 1, not_yet_valid: 1 })
    expect(summary.contextConfidence).toBeCloseTo((1 + 0.35) / 2)
  })

  it('предлагает действующую версию для устаревшего кандидата', () => {
    const { candidates } = screenCandidates(retrieved, [v1, v2], opts)
    expect(candidates[0].replacement?.id).toBe('v2')
  })

  it('в строгом режиме исключает и неопределённые', () => {
    const { summary } = screenCandidates(retrieved, [], { ...opts, strictMode: true })
    expect(summary.excluded).toBe(3)
    expect(summary.contextConfidence).toBe(1)
  })

  it('на прошлую дату оценки старая версия снова актуальна (valid time)', () => {
    const { candidates } = screenCandidates(retrieved.slice(0, 2), [v1, v2], { ...opts, asOf: '2026-09-15' })
    // v1 ещё не заменена; v2 ещё не опубликована
    expect(candidates.map((c) => c.status)).toEqual(['uncertain', 'not_yet_valid'])
  })
})
