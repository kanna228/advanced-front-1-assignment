import { Link } from 'react-router-dom'
import { useGetRunsQuery } from '@/entities/verification-run'
import { formatDate, formatDateTime } from '@/shared/lib'
import { Card, QueryState } from '@/shared/ui'

export function RunHistory({ activeId }: { activeId?: string }) {
  const query = useGetRunsQuery({ limit: 12 })
  return (
    <Card title="История проверок" subtitle="Снимки сохраняют дату вопроса и результат на момент проверки">
      <QueryState query={query} isEmpty={(d) => d.items.length === 0} emptyTitle="Проверок пока нет" emptyText="Задайте вопрос — результат появится здесь.">
        {(data) => (
          <ul className="history">
            {data.items.map((run) => (
              <li key={run.id} className={run.id === activeId ? 'history__item history__item--active' : 'history__item'}>
                <Link to={`/verification/runs/${run.id}`}>{run.question}</Link>
                <span className="muted small">
                  {formatDateTime(run.createdAt)} · на {formatDate(run.asOf)}
                </span>
                <span className="history__counts">
                  <span className="text-good">✓ {run.summary.admitted + run.summary.flagged}</span>
                  <span className={run.summary.excluded ? 'text-bad' : 'muted'}>✕ {run.summary.excluded}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </Card>
  )
}
