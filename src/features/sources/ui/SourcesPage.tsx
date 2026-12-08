import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { countStatuses, useAssessedSources } from '@/entities/source'
import { selectIsAdmin } from '@/entities/session'
import { selectAsOf, selectPolicy } from '@/entities/settings'
import { formatDate, plural, useDebouncedValue, useDocumentTitle } from '@/shared/lib'
import { useAppSelector } from '@/shared/model'
import { PageHeader, QueryState } from '@/shared/ui'
import { filterSources } from '../lib/filterSources'
import { useSourceFilters } from '../model/useSourceFilters'
import { SourceFilters } from './SourceFilters'
import { SourcesTable } from './SourcesTable'

/** Container: данные (RTK Query) + бизнес-логика (verifyTemporal, filterSources) → presenters. */
export function SourcesPage() {
  useDocumentTitle('База знаний')
  const asOf = useAppSelector(selectAsOf)
  const policy = useAppSelector(selectPolicy)
  const isAdmin = useAppSelector(selectIsAdmin)
  const query = useAssessedSources(asOf, policy)
  const { filters, update, reset } = useSourceFilters()
  const debouncedQ = useDebouncedValue(filters.q)
  const counts = useMemo(() => countStatuses(query.data ?? []), [query.data])
  const visible = useMemo(() => (query.data ? filterSources(query.data, { ...filters, q: debouncedQ }) : []), [query.data, filters, debouncedQ])

  return (
    <>
      <PageHeader
        title="База знаний"
        description={`Статусы вычислены на ${formatDate(asOf)} методом metadata-rules-v1`}
        actions={
          isAdmin && (
            <Link className="btn btn--primary btn--md" to="/sources/new">
              + Добавить источник
            </Link>
          )
        }
      />
      <SourceFilters filters={filters} counts={counts} onChange={update} onReset={reset} />
      <QueryState query={query} isEmpty={(d) => d.length === 0} emptyTitle="База знаний пуста">
        {() =>
          visible.length ? (
            <>
              <p className="muted small">
                Показано {visible.length} {plural(visible.length, ['источник', 'источника', 'источников'])} из {query.data?.length}
              </p>
              <SourcesTable items={visible} />
            </>
          ) : (
            <div className="state state--empty">
              <strong>Ничего не найдено</strong>
              <span>Измените условия поиска или сбросьте фильтры.</span>
            </div>
          )
        }
      </QueryState>
    </>
  )
}
