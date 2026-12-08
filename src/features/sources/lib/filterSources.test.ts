import { describe, expect, it } from 'vitest'
import { assessSources } from '@/entities/source'
import type { Source } from '@/entities/source'
import { filterSources } from './filterSources'

const make = (id: string, title: string, patch: Partial<Source> = {}): Source => ({
  id,
  title,
  description: 'описание',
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
  ...patch,
})

const items = assessSources(
  [
    make('a', 'Журнал обращений'),
    make('b', 'Модели эмбеддингов', { supersededAt: '2026-06-01', category: 'Языковые модели' }),
    make('c', 'Чанкинг документов', { verifiedAt: null }),
  ],
  '2026-12-01',
)

describe('filterSources', () => {
  it('ищет по словоформам', () => {
    expect(filterSources(items, { q: 'журналы', statuses: [], category: '', sort: 'title' }).map((s) => s.id)).toEqual(['a'])
  })

  it('фильтрует по статусу и категории', () => {
    expect(filterSources(items, { q: '', statuses: ['outdated'], category: '', sort: 'title' }).map((s) => s.id)).toEqual(['b'])
    expect(filterSources(items, { q: '', statuses: [], category: 'RAG', sort: 'title' })).toHaveLength(2)
  })

  it('сортирует по статусу: проблемные сначала', () => {
    expect(filterSources(items, { q: '', statuses: [], category: '', sort: 'status' }).map((s) => s.id)).toEqual(['b', 'c', 'a'])
  })
})
