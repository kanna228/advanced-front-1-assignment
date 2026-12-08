import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'

/** Граница ошибок маршрутов: сбой одного модуля не роняет всё приложение. */
export function RouteErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : 'Неизвестная ошибка'
  return (
    <div className="state state--error state--page" role="alert">
      <strong>В этом разделе произошла ошибка</strong>
      <code>{message}</code>
      <span>
        <button type="button" className="btn btn--secondary btn--md" onClick={() => window.location.reload()}>
          Перезагрузить
        </button>{' '}
        <Link to="/" className="btn btn--ghost btn--md">
          На дашборд
        </Link>
      </span>
    </div>
  )
}
