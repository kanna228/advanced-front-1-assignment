import { useMemo } from 'react'
import { useGetSourcesQuery } from '../api/sourceApi'
import type { TemporalPolicy } from '../model/types'
import { assessSources } from './temporal'

/**
 * Переиспользуемый хук: загружает источники и оценивает их на дату asOf.
 * Пересчёт мемоизирован и происходит только при смене данных, даты или политики.
 */
export function useAssessedSources(asOf: string, policy: TemporalPolicy) {
  const query = useGetSourcesQuery()
  const assessed = useMemo(() => (query.data ? assessSources(query.data.items, asOf, policy) : undefined), [query.data, asOf, policy])
  return { ...query, data: assessed }
}
