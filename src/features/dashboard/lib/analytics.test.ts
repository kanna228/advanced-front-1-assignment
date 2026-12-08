import { describe, expect, it } from 'vitest'
import { assessSources } from '@/entities/source'
import type { Source } from '@/entities/source'
import type { VerificationRun } from '@/entities/verification-run'
import { byCategory, reviewQueue, runStats, statusTimeline } from './analytics'

const s = (id: string, patch: Partial<Source>): Source => ({
  id,
  title: id,
  description: '',
  category: 'RAG',
  tags: [],
  sourceUrl: 'https://example.org',
  publisher: 'p',
  version: '1',
  sourceGroup: null,
  publishedAt: '2026-01-01',
  validFrom: '2026-01-01',
  validUntil: null,
  verifiedAt: '2026-01-01',
  supersededAt: null,
  retractedAt: null,
  reviewAfterDays: 365,
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
  ...patch,
})

describe('dashboard analytics', () => {
  it('statusTimeline отражает устаревание во времени', () => {
    const sources = [s('a', { validUntil: '2026-06-01' }), s('b', {})]
    const points = statusTimeline(sources, '2026-12-01', { defaultReviewAfterDays: 180 }, 12)
    expect(points).toHaveLength(12)
    expect(points.at(-1)).toMatchObject({ date: '2026-12-01', outdated: 1, current: 1 })
    expect(points.find((p) => p.date === '2026-03-01')).toMatchObject({ outdated: 0, current: 2 })
  })

  it('byCategory группирует по категориям', () => {
    const items = assessSources([s('a', {}), s('b', { category: 'Базы данных', supersededAt: '2026-02-01' })], '2026-06-01')
    expect(byCategory(items).map((r) => [r.category, r.total])).toEqual([
      ['RAG', 1],
      ['Базы данных', 1],
    ])
  })

  it('reviewQueue включает неопределённые и истекающие', () => {
    const items = assessSources(
      [s('soon', { verifiedAt: '2026-01-01', reviewAfterDays: 160 }), s('fresh', { verifiedAt: '2026-05-30' }), s('never', { verifiedAt: null })],
      '2026-06-01',
    )
    expect(reviewQueue(items).map((x) => x.id)).toEqual(['never', 'soon'])
  })

  it('reviewQueue учитывает интересы пользователя', () => {
    const items = assessSources([s('rag', { verifiedAt: null }), s('db', { category: 'Базы данных', verifiedAt: null })], '2026-06-01')
    expect(reviewQueue(items, ['Базы данных']).map((x) => x.id)).toEqual(['db'])
  })

  it('runStats агрегирует проверки', () => {
    const run = (retrieved: number, excluded: number) =>
      ({ verificationMs: 0.2, summary: { retrieved, excluded, contextConfidence: 0.8 } }) as unknown as VerificationRun
    expect(runStats([run(8, 2), run(4, 1)])).toMatchObject({ runs: 2, retrieved: 12, excluded: 3, excludedShare: 0.25 })
    expect(runStats([]).excludedShare).toBe(0)
  })
})
