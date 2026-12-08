import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { STATUS_ORDER } from '@/entities/source'
import type { TemporalStatus } from '@/entities/source'
import type { SourceFilters, SourceSort } from '../lib/filterSources'

const SORTS: SourceSort[] = ['status', 'title', 'published', 'review']

/**
 * Фильтры каталога хранятся в URL, а не в Redux: ссылкой можно поделиться,
 * а кнопка «назад» восстанавливает предыдущий фильтр. Это локальное состояние фичи.
 */
export function useSourceFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo<SourceFilters>(() => {
    const sort = params.get('sort') as SourceSort
    return {
      q: params.get('q') ?? '',
      statuses: (params.get('status')?.split(',') ?? []).filter((s): s is TemporalStatus => STATUS_ORDER.includes(s as TemporalStatus)),
      category: params.get('category') ?? '',
      sort: SORTS.includes(sort) ? sort : 'status',
    }
  }, [params])

  const update = useCallback(
    (patch: Partial<SourceFilters>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          const merged = { ...filters, ...patch }
          const set = (key: string, value: string) => (value ? next.set(key, value) : next.delete(key))
          set('q', merged.q)
          set('status', merged.statuses.join(','))
          set('category', merged.category)
          set('sort', merged.sort === 'status' ? '' : merged.sort)
          return next
        },
        { replace: true },
      )
    },
    [filters, setParams],
  )

  return { filters, update, reset: () => setParams({}, { replace: true }) }
}
