export function Spinner({ label = 'Загрузка…' }: { label?: string }) {
  return (
    <div className="state state--loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden />
      <span>{label}</span>
    </div>
  )
}

/** Плейсхолдер-скелет, повторяющий форму контента, пока данные загружаются. */
export function Skeleton({ rows = 3, height = 18 }: { rows?: number; height?: number }) {
  return (
    <div className="skeleton" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton__row" style={{ height, width: `${90 - i * 12}%` }} />
      ))}
    </div>
  )
}
