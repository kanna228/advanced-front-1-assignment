import { Link } from 'react-router-dom'
import { formatReviewDue, formatVersion, StatusBadge } from '@/entities/source'
import type { AssessedSource } from '@/entities/source'
import { formatDate } from '@/shared/lib'

/** Presenter: получает уже отфильтрованные и оценённые источники. */
export function SourcesTable({ items }: { items: AssessedSource[] }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Источник</th>
            <th>Категория</th>
            <th>Версия</th>
            <th>Опубликован</th>
            <th>Проверка</th>
            <th>Статус на дату оценки</th>
          </tr>
        </thead>
        <tbody>
          {items.map((s) => (
            <tr key={s.id}>
              <td>
                <Link to={`/sources/${s.id}`} className="table__title">
                  {s.title}
                </Link>
                <span className="table__sub">{s.assessment.reasons[0]?.message}</span>
              </td>
              <td>{s.category}</td>
              <td className="nowrap">{formatVersion(s.version)}</td>
              <td className="nowrap">{formatDate(s.publishedAt)}</td>
              <td className={`nowrap ${s.assessment.reasons.some((r) => r.code === 'review_overdue' || r.code === 'never_verified') ? 'text-warn' : ''}`}>{formatReviewDue(s)}</td>
              <td>
                <StatusBadge status={s.assessment.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
