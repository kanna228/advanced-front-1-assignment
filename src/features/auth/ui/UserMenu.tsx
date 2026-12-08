import { Link } from 'react-router-dom'
import { logout, selectCurrentUser } from '@/entities/session'
import { useAppDispatch, useAppSelector } from '@/shared/model'

const ROLE_LABEL = { admin: 'Администратор', researcher: 'Исследователь' } as const

export function UserMenu() {
  const user = useAppSelector(selectCurrentUser)
  const dispatch = useAppDispatch()
  if (!user) return null
  const initials = user.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <div className="user-menu">
      <Link to="/profile" className="user-menu__link" title="Профиль">
        <span className="avatar" aria-hidden>
          {initials}
        </span>
        <span className="user-menu__text">
          <strong>{user.name}</strong>
          <small>{ROLE_LABEL[user.role]}</small>
        </span>
      </Link>
      <button type="button" className="icon-btn" onClick={() => dispatch(logout())} title="Выйти" aria-label="Выйти">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 16l4-4-4-4M19 12H9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  )
}
