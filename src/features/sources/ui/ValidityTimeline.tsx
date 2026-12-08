import type { Source } from '@/entities/source'
import { formatDate, toTime } from '@/shared/lib'

interface Marker {
  key: string
  label: string
  date: string
  tone: 'neutral' | 'good' | 'bad' | 'info' | 'accent'
}

/**
 * Presenter: временная шкала жизненного цикла источника (SVG без библиотек).
 * Показывает интервал действия, события замены/отзыва, последнюю проверку и дату оценки.
 */
export function ValidityTimeline({ source, asOf }: { source: Source; asOf: string }) {
  const markers: Marker[] = [
    { key: 'published', label: 'Публикация', date: source.publishedAt, tone: 'neutral' as const },
    source.validFrom && source.validFrom !== source.publishedAt ? { key: 'validFrom', label: 'Начало действия', date: source.validFrom, tone: 'info' as const } : null,
    source.verifiedAt ? { key: 'verified', label: 'Проверка', date: source.verifiedAt, tone: 'good' as const } : null,
    source.supersededAt ? { key: 'superseded', label: 'Замена версии', date: source.supersededAt, tone: 'bad' as const } : null,
    source.retractedAt ? { key: 'retracted', label: 'Отзыв', date: source.retractedAt, tone: 'bad' as const } : null,
    source.validUntil ? { key: 'validUntil', label: 'Окончание действия', date: source.validUntil, tone: 'bad' as const } : null,
    { key: 'asOf', label: 'Дата оценки', date: asOf, tone: 'accent' as const },
  ].filter((m): m is Marker => m !== null)

  const times = markers.map((m) => toTime(m.date)!)
  const min = Math.min(...times)
  const max = Math.max(...times)
  const pad = Math.max((max - min) * 0.06, 86_400_000 * 5)
  const from = min - pad
  const to = max + pad
  const x = (iso: string) => 40 + ((toTime(iso)! - from) / (to - from)) * 720

  const start = source.validFrom ?? source.publishedAt
  const endCandidates = [source.validUntil, source.supersededAt, source.retractedAt].filter(Boolean) as string[]
  const end = endCandidates.length ? endCandidates.sort()[0] : null
  const sorted = [...markers].sort((a, b) => a.date.localeCompare(b.date))

  return (
    <figure className="timeline">
      <svg viewBox="0 0 800 150" role="img" aria-label="Временная шкала действия источника">
        <line x1="40" x2="760" y1="60" y2="60" className="timeline__axis" />
        <rect x={x(start)} y={50} width={Math.max(2, (end ? x(end) : 760) - x(start))} height={20} rx={4} className="timeline__valid" />
        {end && <rect x={x(end)} y={50} width={Math.max(0, 760 - x(end))} height={20} rx={4} className="timeline__invalid" />}
        {sorted.map((m, i) => (
          <g key={m.key} transform={`translate(${x(m.date)},0)`} className={`timeline__marker timeline__marker--${m.tone}`}>
            <line y1={m.key === 'asOf' ? 20 : 40} y2={80} />
            <circle cy={60} r={m.key === 'asOf' ? 6 : 4.5} />
            <text y={i % 2 ? 128 : 102} textAnchor="middle">
              {m.label}
            </text>
            <text y={i % 2 ? 142 : 116} textAnchor="middle" className="timeline__date">
              {formatDate(m.date)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="timeline__legend">
        <span className="legend legend--valid">интервал действия</span>
        <span className="legend legend--invalid">после окончания, замены или отзыва</span>
      </figcaption>
    </figure>
  )
}
