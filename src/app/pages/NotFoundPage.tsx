import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="state state--empty state--page">
      <strong>Страница не найдена</strong>
      <span>Проверьте адрес или вернитесь на дашборд.</span>
      <Link to="/" className="btn btn--primary btn--md">
        На дашборд
      </Link>
    </div>
  )
}
