import { SOURCE_CATEGORIES, STATUS_META, STATUS_ORDER } from '@/entities/source'
import type { StatusCounts, TemporalStatus } from '@/entities/source'
import { Button } from '@/shared/ui'
import type { SourceFilters as Filters, SourceSort } from '../lib/filterSources'

interface Props {
  filters: Filters
  counts: StatusCounts
  onChange: (patch: Partial<Filters>) => void
  onReset: () => void
}

const SORT_LABELS: Record<SourceSort, string> = { status: 'Сначала проблемные', title: 'По названию', published: 'Сначала новые', review: 'Ближе к сроку проверки' }

export function SourceFilters({ filters, counts, onChange, onReset }: Props) {
  const toggleStatus = (status: TemporalStatus) =>
    onChange({ statuses: filters.statuses.includes(status) ? filters.statuses.filter((s) => s !== status) : [...filters.statuses, status] })
  const active = filters.q || filters.statuses.length || filters.category || filters.sort !== 'status'
  return (
    <div className="filters">
      <input
        className="input filters__search"
        type="search"
        placeholder="Поиск по названию, описанию, тегам…"
        aria-label="Поиск источников"
        value={filters.q}
        onChange={(e) => onChange({ q: e.target.value })}
      />
      <select className="input" aria-label="Категория" value={filters.category} onChange={(e) => onChange({ category: e.target.value })}>
        <option value="">Все категории</option>
        {SOURCE_CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <select className="input" aria-label="Сортировка" value={filters.sort} onChange={(e) => onChange({ sort: e.target.value as SourceSort })}>
        {Object.entries(SORT_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <div className="chips" role="group" aria-label="Фильтр по статусу">
        {STATUS_ORDER.map((status) => (
          <button
            key={status}
            type="button"
            className={`chip chip--${STATUS_META[status].tone} ${filters.statuses.includes(status) ? 'chip--active' : ''}`}
            aria-pressed={filters.statuses.includes(status)}
            onClick={() => toggleStatus(status)}
          >
            {STATUS_META[status].short} <b>{counts[status]}</b>
          </button>
        ))}
      </div>
      {active ? (
        <Button variant="ghost" size="sm" onClick={onReset}>
          Сбросить
        </Button>
      ) : null}
    </div>
  )
}
