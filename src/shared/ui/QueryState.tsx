import type { ReactNode } from 'react'
import { getErrorMessage } from '../api/errors'
import { Skeleton } from './Spinner'
import { EmptyState, ErrorState } from './StateViews'

interface QueryStateProps<T> {
  /** Поля результата хука RTK Query: одинаковый контракт для всех запросов приложения. */
  query: { data?: T; isLoading: boolean; isFetching?: boolean; isError: boolean; error?: unknown; refetch?: () => unknown }
  isEmpty?: (data: T) => boolean
  emptyTitle?: string
  emptyText?: ReactNode
  loading?: ReactNode
  children: (data: T) => ReactNode
}

/**
 * Единая обработка асинхронных состояний: loading → error (с повтором) → empty → success.
 * Компоненты-представления получают уже готовые данные и не дублируют эту логику.
 */
export function QueryState<T>({ query, isEmpty, emptyTitle = 'Нет данных', emptyText, loading, children }: QueryStateProps<T>) {
  if (query.isLoading) return <>{loading ?? <Skeleton rows={4} />}</>
  if (query.isError) return <ErrorState message={getErrorMessage(query.error)} onRetry={query.refetch ? () => query.refetch?.() : undefined} />
  if (query.data === undefined) return null
  if (isEmpty?.(query.data)) return <EmptyState title={emptyTitle}>{emptyText}</EmptyState>
  return <div className={`query-state ${query.isFetching ? 'is-refreshing' : ''}`}>{children(query.data)}</div>
}
