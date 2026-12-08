import { Link } from 'react-router-dom'
import { useGetNotificationsQuery } from '../api/notificationsApi'

/** Колокольчик в шапке: фоновый опрос раз в 30 секунд + обновление по инвалидации тега. */
export function NotificationBell() {
  const { data } = useGetNotificationsQuery(undefined, { pollingInterval: 30_000, refetchOnFocus: true })
  const unread = data?.unread ?? 0
  return (
    <Link to="/notifications" className="icon-btn bell" aria-label={`Уведомления: непрочитанных ${unread}`} title="Уведомления">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
        <path d="M12 3a6 6 0 0 0-6 6v3.6L4.3 16a1 1 0 0 0 .9 1.5h13.6a1 1 0 0 0 .9-1.5L18 12.6V9a6 6 0 0 0-6-6Zm0 18a2.5 2.5 0 0 0 2.4-2h-4.8A2.5 2.5 0 0 0 12 21Z" fill="currentColor" />
      </svg>
      {unread > 0 && <span className="bell__count">{unread > 9 ? '9+' : unread}</span>}
    </Link>
  )
}
