import { Link } from 'react-router-dom'
import { formatVersion, ReasonList, StatusBadge } from '@/entities/source'
import type { RunCandidate, VerificationRun } from '@/entities/verification-run'
import { formatDate, percent, plural } from '@/shared/lib'
import { Card, StatTile } from '@/shared/ui'

function CandidateItem({ c, index }: { c: RunCandidate; index?: number }) {
  return (
    <li className={`candidate candidate--${c.decision}`}>
      <div className="candidate__head">
        {index !== undefined && <span className="candidate__ref">[S{index + 1}]</span>}
        <Link to={`/sources/${c.sourceId}`} className="candidate__title">
          {c.title}
        </Link>
        <StatusBadge status={c.status} />
      </div>
      <div className="candidate__meta">
        <span>{c.category}</span>
        <span>{formatVersion(c.version)}</span>
        <span className="score" title="Лексическая релевантность при извлечении">
          релевантность
          <span className="score__bar">
            <span style={{ width: `${Math.round(c.retrievalScore * 100)}%` }} />
          </span>
          {c.retrievalScore.toFixed(2)}
        </span>
      </div>
      <ReasonList reasons={c.reasons} />
      {c.replacement && (
        <p className="callout callout--good">
          Вместо него стоит использовать: <Link to={`/sources/${c.replacement.id}`}>{c.replacement.title}</Link> ({formatVersion(c.replacement.version)})
        </p>
      )}
    </li>
  )
}

/** Presenter результата проверки — используется и для текущей проверки, и для сохранённых снимков. */
export function RunResult({ run }: { run: VerificationRun }) {
  const kept = run.candidates.filter((c) => c.decision !== 'excluded')
  const excluded = run.candidates.filter((c) => c.decision === 'excluded')
  const invalidCount = excluded.filter((c) => c.status === 'outdated' || c.status === 'not_yet_valid').length
  const s = run.summary
  return (
    <div className="run-result">
      <div className="stats-row">
        <StatTile label="Извлечено кандидатов" value={s.retrieved} hint={`за ${run.retrievalMs.toFixed(1)} мс`} />
        <StatTile label="Допущено в контекст" value={s.admitted} tone="good" hint={s.flagged ? `+ ${s.flagged} с предупреждением` : 'без предупреждений'} />
        <StatTile label="Исключено" value={s.excluded} tone={s.excluded ? 'bad' : 'neutral'} hint={`${percent(s.excluded, s.retrieved)}% извлечённого`} />
        <StatTile label="Временная уверенность" value={s.contextConfidence.toFixed(2)} tone="info" hint={`проверка заняла ${run.verificationMs.toFixed(2)} мс`} />
      </div>
      {s.retrieved === 0 && <p className="callout">Поиск не нашёл подходящих источников. Переформулируйте вопрос или снимите фильтр категории.</p>}
      {excluded.length > 0 && (
        <p className="callout callout--bad">
          Без временной верификации в контекст модели попали бы {excluded.length} {plural(excluded.length, ['источник', 'источника', 'источников'])}, исключённых
          на {formatDate(run.asOf)}: {invalidCount} — устаревшие или ещё не вступившие в силу
          {excluded.length > invalidCount && `, ${excluded.length - invalidCount} — без актуальной проверки (строгий режим)`}.
        </p>
      )}
      <div className="grid grid--2">
        <Card title={`Контекст для модели (${kept.length})`} subtitle="Фрагменты, которые будут переданы LLM с идентификаторами для цитирования">
          {kept.length ? (
            <ol className="candidates">
              {kept.map((c, i) => (
                <CandidateItem key={c.sourceId} c={c} index={i} />
              ))}
            </ol>
          ) : (
            <p className="muted">Ни один кандидат не прошёл проверку — система должна ответить, что актуальных данных нет.</p>
          )}
        </Card>
        <Card title={`Исключено (${excluded.length})`} subtitle="Отфильтровано до генерации, причины сохранены в снимке">
          {excluded.length ? (
            <ul className="candidates">
              {excluded.map((c) => (
                <CandidateItem key={c.sourceId} c={c} />
              ))}
            </ul>
          ) : (
            <p className="muted">Устаревших кандидатов нет.</p>
          )}
        </Card>
      </div>
    </div>
  )
}
