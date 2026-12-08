import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { UserMenu } from '@/features/auth'
import { NotificationBell, ToastViewport } from '@/features/notifications'
import { AsOfControl } from '@/features/settings'

const NAV = [
  { to: '/', label: 'Дашборд', icon: '◧', end: true },
  { to: '/verification', label: 'Проверка контекста', icon: '✓', end: false },
  { to: '/sources', label: 'База знаний', icon: '☰', end: false },
  { to: '/notifications', label: 'Уведомления', icon: '◔', end: false },
  { to: '/settings', label: 'Настройки', icon: '⚙', end: false },
]

/**
 * Виджет — композиция независимых фич в общий каркас страницы.
 * Сам виджет не содержит бизнес-логики: только раскладку и навигацию.
 */
export function AppShell() {
  const [navOpen, setNavOpen] = useState(false)
  const location = useLocation()
  const [lastPath, setLastPath] = useState(location.pathname)
  // Закрываем мобильное меню при переходе на другую страницу (паттерн «состояние из props»)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    setNavOpen(false)
  }

  return (
    <div className={`shell ${navOpen ? 'shell--nav-open' : ''}`}>
      <a href="#main" className="skip-link">
        Перейти к содержимому
      </a>
      <aside className="sidebar">
        <div className="sidebar__brand">
          <span className="logo" aria-hidden />
          <div>
            <strong>Chronicle Studio</strong>
            <small>временная верификация RAG</small>
          </div>
        </div>
        <nav aria-label="Основная навигация">
          <ul className="nav">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} className={({ isActive }) => `nav__link ${isActive ? 'nav__link--active' : ''}`}>
                  <span className="nav__icon" aria-hidden>
                    {item.icon}
                  </span>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <p className="sidebar__note">
          Метод <b>metadata-rules-v1</b>: интервал действия, замена версии, отзыв и срок годности проверки.
        </p>
      </aside>
      <div className="shell__main">
        <header className="topbar">
          <button type="button" className="icon-btn topbar__menu" aria-label="Меню" aria-expanded={navOpen} onClick={() => setNavOpen((v) => !v)}>
            ☰
          </button>
          <AsOfControl />
          <div className="topbar__right">
            <NotificationBell />
            <UserMenu />
          </div>
        </header>
        <main id="main" className="content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <button type="button" className="shell__backdrop" aria-label="Закрыть меню" tabIndex={-1} onClick={() => setNavOpen(false)} />
      <ToastViewport />
    </div>
  )
}
