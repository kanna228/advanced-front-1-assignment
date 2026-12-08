import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { formatVersion, ReasonList, StatusBadge, STATUS_META, findReplacement, useGetSourceQuery, useGetSourcesQuery, verifyTemporal } from '@/entities/source'
import type { Source } from '@/entities/source'
import { selectIsAdmin } from '@/entities/session'
import { selectAsOf, selectPolicy } from '@/entities/settings'
import { formatDate, todayIso, useDocumentTitle } from '@/shared/lib'
import { useAppSelector } from '@/shared/model'
import { Button, Card, ConfirmDialog, PageHeader, QueryState } from '@/shared/ui'
import { useDeleteSourceMutation, useUpdateSourceMutation } from '../api/sourceMutations'
import { ValidityTimeline } from './ValidityTimeline'

export function SourceDetailsPage() {
  const { sourceId = '' } = useParams()
  const query = useGetSourceQuery(sourceId)
  useDocumentTitle(query.data?.title ?? 'Источник')
  return <QueryState query={query}>{(source) => <SourceDetails source={source} />}</QueryState>
}

function SourceDetails({ source }: { source: Source }) {
  const navigate = useNavigate()
  const asOf = useAppSelector(selectAsOf)
  const policy = useAppSelector(selectPolicy)
  const isAdmin = useAppSelector(selectIsAdmin)
  const catalog = useGetSourcesQuery()
  const all = catalog.data
  const [updateSource, update] = useUpdateSourceMutation()
  const [deleteSource, removal] = useDeleteSourceMutation()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const assessment = useMemo(() => verifyTemporal(source, asOf, policy), [source, asOf, policy])
  const versions = useMemo(
    () => (source.sourceGroup && all ? all.items.filter((s) => s.sourceGroup === source.sourceGroup).sort((a, b) => a.publishedAt.localeCompare(b.publishedAt)) : []),
    [all, source.sourceGroup],
  )
  const replacement = useMemo(
    () => (assessment.status === 'outdated' && all ? findReplacement(source, all.items, asOf, policy) : null),
    [assessment.status, all, source, asOf, policy],
  )

  // Проверка актуальности — реальное действие, оно происходит сегодня. При сдвинутой дате оценки
  // запись «задним числом» затёрла бы более свежую проверку, поэтому кнопка тогда недоступна.
  const canReverify = asOf === todayIso()
  // Даты метода — календарные дни (UTC-полночь), как и дата оценки asOf
  const reverify = () => updateSource({ id: source.id, patch: { verifiedAt: `${todayIso()}T00:00:00.000Z` }, change: 'reverified' })
  const remove = async () => {
    try {
      await deleteSource({ id: source.id, title: source.title }).unwrap()
      navigate('/sources', { replace: true })
    } catch {
      // Текст ошибки показывает глобальный обработчик мутаций (тост); диалог просто закрываем
      setConfirmOpen(false)
    }
  }

  return (
    <>
      <PageHeader
        title={source.title}
        description={
          <>
            <Link to="/sources">← База знаний</Link> · {source.category} · {formatVersion(source.version)}
          </>
        }
        actions={
          isAdmin && (
            <>
              {(assessment.status === 'uncertain' || assessment.status === 'current') && (
                <Button
                  variant="secondary"
                  loading={update.isLoading}
                  disabled={!canReverify}
                  onClick={reverify}
                  title={canReverify ? 'Записать сегодняшнюю проверку актуальности' : 'Подтвердить можно только при дате оценки «сегодня»'}
                >
                  ✓ Подтвердить актуальность
                </Button>
              )}
              <Link className="btn btn--secondary btn--md" to={`/sources/${source.id}/edit`}>
                Редактировать
              </Link>
              <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                Удалить
              </Button>
            </>
          )
        }
      />
      <div className="grid grid--main">
        <Card title="Временная оценка" subtitle={`На ${formatDate(asOf)} · метод ${assessment.method}`} className={`card--status card--${STATUS_META[assessment.status].tone}`}>
          <div className="assessment">
            <StatusBadge status={assessment.status} />
            <span className="assessment__confidence">
              Временная уверенность: <b>{assessment.confidence.toFixed(2)}</b>
            </span>
          </div>
          <ReasonList reasons={assessment.reasons} />
          {replacement && (
            <p className="callout callout--good">
              Актуальная замена: <Link to={`/sources/${replacement.id}`}>{replacement.title}</Link> ({formatVersion(replacement.version)})
            </p>
          )}
          {assessment.status === 'outdated' && !replacement && catalog.isLoading && <p className="muted small">Ищем действующую версию…</p>}
          {assessment.status === 'outdated' && !replacement && catalog.isError && <p className="muted small">Не удалось загрузить каталог для поиска замены.</p>}
          {assessment.status === 'outdated' && !replacement && all && <p className="callout callout--bad">Действующей версии этого документа в базе знаний нет.</p>}
          <p className="muted small">{STATUS_META[assessment.status].description} Статус отражает метаданные, а не доказанную истинность текста.</p>
        </Card>
        <Card title="Метаданные">
          <dl className="meta-list">
            <dt>Издатель</dt>
            <dd>{source.publisher}</dd>
            <dt>Ссылка</dt>
            <dd>
              <a href={source.sourceUrl} target="_blank" rel="noreferrer noopener">
                {source.sourceUrl}
              </a>
            </dd>
            <dt>Опубликован</dt>
            <dd>{formatDate(source.publishedAt)}</dd>
            <dt>Действует</dt>
            <dd>
              {formatDate(source.validFrom ?? source.publishedAt)} — {source.validUntil ? `${formatDate(source.validUntil)} (не включительно)` : 'без срока'}
            </dd>
            <dt>Последняя проверка</dt>
            <dd>{formatDate(source.verifiedAt, 'не проводилась')}</dd>
            <dt>Политика проверки</dt>
            <dd>{source.reviewAfterDays ? `каждые ${source.reviewAfterDays} дн.` : `по умолчанию (${policy.defaultReviewAfterDays} дн.)`}</dd>
            <dt>Заменён</dt>
            <dd>{formatDate(source.supersededAt)}</dd>
            <dt>Отозван</dt>
            <dd>{formatDate(source.retractedAt)}</dd>
            <dt>Теги</dt>
            <dd>{source.tags.length ? source.tags.join(', ') : '—'}</dd>
          </dl>
        </Card>
      </div>
      <Card title="Жизненный цикл" subtitle={source.description}>
        <ValidityTimeline source={source} asOf={asOf} />
      </Card>
      {versions.length > 1 && (
        <Card title="Версии документа" subtitle={`Группа «${source.sourceGroup}»`}>
          <ul className="versions">
            {versions.map((v) => (
              <li key={v.id} className={v.id === source.id ? 'versions__item versions__item--current' : 'versions__item'}>
                <Link to={`/sources/${v.id}`}>{v.title}</Link>
                <span className="muted small">
                  {formatVersion(v.version)} · {formatDate(v.publishedAt)}
                </span>
                <StatusBadge status={verifyTemporal(v, asOf, policy).status} />
              </li>
            ))}
          </ul>
        </Card>
      )}
      <ConfirmDialog
        open={confirmOpen}
        title="Удалить источник?"
        danger
        confirmLabel="Удалить"
        loading={removal.isLoading}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={remove}
      >
        «{source.title}» исчезнет из базы знаний и перестанет попадать в контекст. Сохранённые проверки сохранят ссылку на него.
      </ConfirmDialog>
    </>
  )
}
