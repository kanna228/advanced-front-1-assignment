import { Navigate, useLocation } from 'react-router-dom'
import { login, selectIsAuthenticated, selectSessionError, selectSessionStatus } from '@/entities/session'
import { useAppDispatch, useAppSelector } from '@/shared/model'
import { useDocumentTitle } from '@/shared/lib'
import { Button } from '@/shared/ui'
import { LoginForm } from './LoginForm'

/** Публичные демонстрационные учётные записи mock API (не реальные пароли). */
const DEMO_ACCOUNTS = [
  { label: 'Исследователь', hint: 'просмотр и проверка контекста', email: 'student@example.test', password: 'StudentDemo!2026' },
  { label: 'Администратор', hint: 'плюс редактирование базы знаний', email: 'admin@example.test', password: 'AdminDemo!2026' },
]

/** Container: связывает форму входа с состоянием сессии в Redux и маршрутизацией. */
export function LoginPage() {
  useDocumentTitle('Вход')
  const dispatch = useAppDispatch()
  const location = useLocation()
  const status = useAppSelector(selectSessionStatus)
  const error = useAppSelector(selectSessionError)
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  if (isAuthenticated) return <Navigate to={from} replace />

  const loading = status === 'authenticating'
  return (
    <main className="auth">
      <section className="auth__panel">
        <div className="auth__brand">
          <span className="logo" aria-hidden />
          <div>
            <strong>Chronicle Studio</strong>
            <span>Временная верификация знаний для RAG</span>
          </div>
        </div>
        <h1 className="auth__title">Вход в систему</h1>
        <LoginForm loading={loading} error={error} onSubmit={(values) => dispatch(login(values))} />
        <div className="auth__demo">
          <span className="auth__demo-title">Демо-доступ одним нажатием</span>
          {DEMO_ACCOUNTS.map((a) => (
            <Button key={a.email} variant="secondary" disabled={loading} onClick={() => dispatch(login({ email: a.email, password: a.password }))}>
              {a.label}
              <small>{a.hint}</small>
            </Button>
          ))}
        </div>
      </section>
      <aside className="auth__aside" aria-hidden>
        <h2>Устаревшее знание опаснее отсутствующего</h2>
        <p>
          Поисковый модуль RAG находит тематически похожие документы, но не знает, действуют ли они на дату вопроса. Chronicle Studio проверяет временные
          метаданные каждого кандидата до того, как он попадёт в контекст языковой модели.
        </p>
        <ul>
          <li>
            <b>Актуален</b> — проверки пройдены
          </li>
          <li>
            <b>Требует проверки</b> — нет свежего подтверждения
          </li>
          <li>
            <b>Устарел</b> — истёк, заменён или отозван
          </li>
          <li>
            <b>Ещё не действует</b> — вступит в силу позже
          </li>
        </ul>
      </aside>
    </main>
  )
}
