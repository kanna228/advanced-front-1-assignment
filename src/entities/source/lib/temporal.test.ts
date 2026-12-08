import { describe, expect, it } from 'vitest'
import type { Source } from '../model/types'
import { countStatuses, findReplacement, isExcluded, verifyTemporal } from './temporal'

const base: Source = {
  id: 's1',
  title: 'Руководство v1',
  description: '',
  category: 'RAG',
  tags: [],
  sourceUrl: 'https://example.org/s1',
  publisher: 'Синтетический каталог',
  version: '1.0',
  sourceGroup: 'guide',
  publishedAt: '2026-01-15',
  validFrom: '2026-01-15',
  validUntil: null,
  verifiedAt: '2026-11-01',
  supersededAt: null,
  retractedAt: null,
  reviewAfterDays: 180,
  createdAt: '2026-01-15',
  updatedAt: '2026-01-15',
}
const src = (patch: Partial<Source>): Source => ({ ...base, ...patch })

describe('verifyTemporal — метод metadata-rules-v1', () => {
  it('возвращает current, когда проверка свежая и нет инвалидирующих событий', () => {
    const r = verifyTemporal(base, '2026-12-01')
    expect(r.status).toBe('current')
    expect(r.confidence).toBe(1)
    expect(r.reasons[0].code).toBe('checks_passed')
    expect(r.reviewAgeDays).toBe(30)
    expect(r.daysUntilReview).toBe(150)
  })

  it('не считает источник действительным до публикации', () => {
    const r = verifyTemporal(base, '2026-01-14')
    expect(r.status).toBe('not_yet_valid')
    expect(r.reasons.map((x) => x.code)).toEqual(['not_published', 'not_yet_valid'])
  })

  it('validUntil — исключительная граница: в сам день окончания источник уже устарел', () => {
    const s = src({ validUntil: '2026-06-01', verifiedAt: '2026-05-01' })
    expect(verifyTemporal(s, '2026-05-31T23:59:59Z').status).toBe('current')
    expect(verifyTemporal(s, '2026-06-01').status).toBe('outdated')
  })

  it('замена версии действует с даты supersededAt включительно', () => {
    const s = src({ supersededAt: '2026-10-01', verifiedAt: '2026-09-01' })
    expect(verifyTemporal(s, '2026-09-30').status).toBe('current')
    const r = verifyTemporal(s, '2026-10-01')
    expect(r.status).toBe('outdated')
    expect(r.reasons[0].code).toBe('superseded')
  })

  it('возвращает все сработавшие причины устаревания', () => {
    const r = verifyTemporal(src({ supersededAt: '2026-03-01', retractedAt: '2026-04-01' }), '2026-12-01')
    expect(r.reasons.map((x) => x.code)).toEqual(['superseded', 'retracted'])
  })

  it('без проверки на дату оценки статус uncertain, а не outdated', () => {
    expect(verifyTemporal(src({ verifiedAt: null }), '2026-12-01').reasons[0].code).toBe('never_verified')
    // проверка, сделанная ПОСЛЕ даты оценки, не учитывается
    expect(verifyTemporal(src({ verifiedAt: '2026-11-01' }), '2026-10-01').status).toBe('uncertain')
  })

  it('просроченная проверка даёт uncertain с уверенностью 0.35', () => {
    const r = verifyTemporal(src({ verifiedAt: '2026-01-15', reviewAfterDays: 90 }), '2026-06-01')
    expect(r.status).toBe('uncertain')
    expect(r.confidence).toBe(0.35)
    expect(r.reasons[0].code).toBe('review_overdue')
    expect(r.daysUntilReview).toBeLessThan(0)
  })

  it('использует политику по умолчанию, если у источника нет reviewAfterDays', () => {
    const s = src({ verifiedAt: '2026-01-15', reviewAfterDays: null })
    expect(verifyTemporal(s, '2026-06-01', { defaultReviewAfterDays: 365 }).status).toBe('current')
    expect(verifyTemporal(s, '2026-06-01', { defaultReviewAfterDays: 30 }).status).toBe('uncertain')
  })

  it('отклоняет некорректную дату оценки', () => {
    expect(() => verifyTemporal(base, 'not-a-date')).toThrow(TypeError)
  })
})

describe('вспомогательные функции', () => {
  it('isExcluded учитывает строгий режим', () => {
    expect(isExcluded('outdated')).toBe(true)
    expect(isExcluded('uncertain')).toBe(false)
    expect(isExcluded('uncertain', true)).toBe(true)
    expect(isExcluded('current', true)).toBe(false)
  })

  it('countStatuses считает статусы', () => {
    expect(countStatuses([{ status: 'current' }, { status: 'outdated' }, { status: 'current' }])).toEqual({
      current: 2,
      uncertain: 0,
      outdated: 1,
      not_yet_valid: 0,
    })
  })

  it('findReplacement находит действующую версию той же группы', () => {
    const v1 = src({ id: 'v1', supersededAt: '2026-10-01' })
    const v2 = src({ id: 'v2', version: '2.0', publishedAt: '2026-10-01', validFrom: '2026-10-01', verifiedAt: '2026-11-01' })
    const other = src({ id: 'x', sourceGroup: 'other' })
    expect(findReplacement(v1, [v1, v2, other], '2026-12-01')?.id).toBe('v2')
    // до вступления v2 в силу замены нет
    expect(findReplacement(v1, [v1, v2, other], '2026-09-01')).toBeNull()
  })

  it('findReplacement в строгом режиме не предлагает непроверенную версию', () => {
    const v1 = src({ id: 'v1', supersededAt: '2026-10-01' })
    const v2 = src({ id: 'v2', version: '2.0', publishedAt: '2026-10-01', validFrom: '2026-10-01', verifiedAt: null })
    expect(findReplacement(v1, [v1, v2], '2026-12-01')?.id).toBe('v2')
    expect(findReplacement(v1, [v1, v2], '2026-12-01', undefined, true)).toBeNull()
  })
})
