import { Link, useParams } from 'react-router-dom'
import { useGetRunQuery } from '@/entities/verification-run'
import { formatDate, formatDateTime, useDocumentTitle } from '@/shared/lib'
import { PageHeader, QueryState } from '@/shared/ui'
import { RunHistory } from './RunHistory'
import { RunResult } from './RunResult'

/** Просмотр сохранённого снимка: результат на момент проверки, даже если метаданные потом изменились. */
export function RunDetailsPage() {
  const { runId = '' } = useParams()
  const query = useGetRunQuery(runId)
  useDocumentTitle('Снимок проверки')
  return (
    <>
      <QueryState query={query}>
        {(run) => (
          <>
            <PageHeader
              title={run.question}
              description={
                <>
                  <Link to="/verification">← Новая проверка</Link> · снимок от {formatDateTime(run.createdAt)} · дата вопроса {formatDate(run.asOf)} · top-k {run.topK} ·{' '}
                  {run.strictMode ? 'строгий режим' : 'стандартный режим'}
                </>
              }
            />
            <RunResult run={run} />
          </>
        )}
      </QueryState>
      <RunHistory activeId={runId} />
    </>
  )
}
