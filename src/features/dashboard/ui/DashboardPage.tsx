import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { countStatuses, formatReviewDue, StatusBadge, useAssessedSources, useGetSourcesQuery } from '@/entities/source'
import { selectAsOf, selectPolicy } from '@/entities/settings'
import { selectCurrentUser } from '@/entities/session'
import { useGetRunsQuery } from '@/entities/verification-run'
import { formatDate, formatDateTime, percent, useDocumentTitle } from '@/shared/lib'
import { useAppSelector } from '@/shared/model'
import { Card, PageHeader, QueryState, Skeleton, StatTile } from '@/shared/ui'
import { byCategory, reviewQueue, runStats, statusPie, statusTimeline } from '../lib/analytics'
import { CategoryChart, StatusDonut, TimelineChart } from './Charts'

export function DashboardPage() {
  useDocumentTitle('Дашборд')
  const asOf = useAppSelector(selectAsOf)
  const policy = useAppSelector(selectPolicy)
  const user = useAppSelector(selectCurrentUser)
  const sources = useAssessedSources(asOf, policy)
  const raw = useGetSourcesQuery()
  const runs = useGetRunsQuery({ limit: 50 })

  const counts = useMemo(() => countStatuses(sources.data ?? []), [sources.data])
  const timeline = useMemo(() => (raw.data ? statusTimeline(raw.data.items, asOf, policy) : []), [raw.data, asOf, policy])
  const categories = useMemo(() => byCategory(sources.data ?? []), [sources.data])
  const interests = user?.interests
  const queue = useMemo(() => reviewQueue(sources.data ?? [], interests).slice(0, 6), [sources.data, interests])
  const stats = useMemo(() => runStats(runs.data?.items ?? []), [runs.data])
  const total = sources.data?.length ?? 0

  return (
    <>
      <PageHeader title={`Здравствуйте, ${user?.name ?? ''}`} description={`Состояние базы знаний на ${formatDate(asOf)}. Дату оценки можно сменить в шапке — все показатели пересчитаются.`} />
      <QueryState query={sources} loading={<Skeleton rows={6} height={28} />}>
        {() => (
          <div className="stack">
            <div className="stats-row">
              <StatTile label="Источников в базе" value={total} hint={`${categories.length} категорий`} />
              <StatTile label="Актуальные" value={counts.current} tone="good" hint={`${percent(counts.current, total)}% базы`} />
              <StatTile label="Требуют проверки" value={counts.uncertain} tone="warn" hint="допускаются с предупреждением" />
              <StatTile label="Устаревшие" value={counts.outdated} tone="bad" hint={`${percent(counts.outdated, total)}% — исключаются из контекста`} />
              <StatTile
                label="Перехвачено в проверках"
                value={runs.data ? `${Math.round(stats.excludedShare * 100)}%` : '—'}
                tone="info"
                hint={runsHint(runs, stats)}
              />
            </div>
            <div className="grid grid--chart">
              <Card title="Статусы источников" subtitle="Распределение на дату оценки">
                <StatusDonut data={statusPie(counts)} total={total} />
              </Card>
              <Card title="Деградация базы знаний" subtitle="Тот же метод на первое число каждого месяца: без обновлений доля устаревших растёт">
                <TimelineChart data={timeline} />
              </Card>
            </div>
            <div className="grid grid--2">
              <Card title="По категориям">
                <CategoryChart data={categories} />
              </Card>
              <Card
                title="Очередь на проверку"
                subtitle={
                  interests?.length
                    ? `Категории из вашего профиля (${interests.length}): нет подтверждения или срок истекает в течение 30 дней`
                    : 'Нет подтверждения или срок проверки истекает в течение 30 дней'
                }
                actions={
                  <Link to="/sources?sort=review" className="link-small">
                    Все →
                  </Link>
                }
              >
                {queue.length ? (
                  <ul className="queue">
                    {queue.map((s) => (
                      <li key={s.id}>
                        <Link to={`/sources/${s.id}`}>{s.title}</Link>
                        <span className="muted small">
                          {formatReviewDue(s)}
                        </span>
                        <StatusBadge status={s.assessment.status} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">Все источники проверены вовремя.</p>
                )}
              </Card>
            </div>
            <Card
              title="Последние проверки контекста"
              actions={
                <Link to="/verification" className="link-small">
                  Новая проверка →
                </Link>
              }
            >
              <QueryState query={runs} isEmpty={(d) => d.items.length === 0} emptyTitle="Проверок пока нет" emptyText="Запустите первую проверку RAG-контекста.">
                {(data) => (
                  <div className="table-wrap">
                    <table className="table table--compact">
                      <thead>
                        <tr>
                          <th>Вопрос</th>
                          <th>Дата вопроса</th>
                          <th>Извлечено</th>
                          <th>Исключено</th>
                          <th>Уверенность</th>
                          <th>Проверка</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.items.slice(0, 5).map((r) => (
                          <tr key={r.id}>
                            <td>
                              <Link to={`/verification/runs/${r.id}`}>{r.question}</Link>
                              <span className="table__sub">{formatDateTime(r.createdAt)}</span>
                            </td>
                            <td className="nowrap">{formatDate(r.asOf)}</td>
                            <td>{r.summary.retrieved}</td>
                            <td className={r.summary.excluded ? 'text-bad' : ''}>{r.summary.excluded}</td>
                            <td>{r.summary.contextConfidence.toFixed(2)}</td>
                            <td className="nowrap">{r.verificationMs.toFixed(2)} мс</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </QueryState>
            </Card>
          </div>
        )}
      </QueryState>
    </>
  )
}

function runsHint(runs: { isLoading: boolean; isError: boolean }, stats: ReturnType<typeof runStats>): string {
  if (runs.isLoading) return 'загружаем историю проверок…'
  if (runs.isError) return 'историю проверок загрузить не удалось'
  return stats.runs ? `${stats.excluded} из ${stats.retrieved} кандидатов · ${stats.runs} проверок` : 'проверок ещё не было'
}
