import { STATUS_META } from '../lib/statusMeta'
import type { TemporalStatus } from '../model/types'

export function StatusBadge({ status }: { status: TemporalStatus }) {
  const meta = STATUS_META[status]
  return (
    <span className={`badge badge--${meta.tone}`} title={meta.description}>
      <span className="badge__dot" aria-hidden />
      {meta.label}
    </span>
  )
}
