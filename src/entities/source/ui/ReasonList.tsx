import type { TemporalReason } from '../model/types'

export function ReasonList({ reasons }: { reasons: TemporalReason[] }) {
  return (
    <ul className="reasons">
      {reasons.map((r) => (
        <li key={r.code} className={`reasons__item reasons__item--${r.code}`}>
          {r.message}
        </li>
      ))}
    </ul>
  )
}
