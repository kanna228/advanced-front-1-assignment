import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDateTime, useDocumentTitle } from '@/shared/lib'
import { Button, Card, PageHeader, QueryState } from '@/shared/ui'
import { useDeleteNotificationMutation, useGetNotificationsQuery, useMarkAllReadMutation, useMarkReadMutation } from '../api/notificationsApi'

const KIND_LABEL = { verification: 'Проверка', source: 'База знаний', system: 'Система' } as const

export function NotificationsPage() {
  useDocumentTitle('Уведомления')
  const query = useGetNotificationsQuery()
  const [markRead] = useMarkReadMutation()
  const [markAllRead, markAll] = useMarkAllReadMutation()
  const [remove] = useDeleteNotificationMutation()
  const [onlyUnread, setOnlyUnread] = useState(false)

  return (
    <>
      <PageHeader
        title="Уведомления"
        description="Создаются автоматически при проверках и изменениях базы знаний"
        actions={
          <Button variant="secondary" loading={markAll.isLoading} disabled={!query.data?.unread} onClick={() => markAllRead()}>
            Прочитать все
          </Button>
        }
      />
      <div className="chips">
        <button type="button" className={`chip ${!onlyUnread ? 'chip--active' : ''}`} aria-pressed={!onlyUnread} onClick={() => setOnlyUnread(false)}>
          Все <b>{query.data?.items.length ?? 0}</b>
        </button>
        <button type="button" className={`chip ${onlyUnread ? 'chip--active' : ''}`} aria-pressed={onlyUnread} onClick={() => setOnlyUnread(true)}>
          Непрочитанные <b>{query.data?.unread ?? 0}</b>
        </button>
      </div>
      <Card>
        <QueryState query={query} isEmpty={(d) => d.items.length === 0} emptyTitle="Уведомлений нет">
          {(data) => {
            const items = onlyUnread ? data.items.filter((n) => !n.read) : data.items
            if (!items.length) return <p className="muted">Все уведомления прочитаны.</p>
            return (
              <ul className="notifications">
                {items.map((n) => (
                  <li key={n.id} className={`notification notification--${n.severity} ${n.read ? '' : 'notification--unread'}`}>
                    <div className="notification__body">
                      <span className="notification__meta">
                        {KIND_LABEL[n.kind]} · {formatDateTime(n.createdAt)}
                      </span>
                      <strong>{n.title}</strong>
                      <span>{n.message}</span>
                      {n.link && (
                        <Link to={n.link} onClick={() => !n.read && markRead(n.id)} className="link-small">
                          Открыть →
                        </Link>
                      )}
                    </div>
                    <div className="notification__actions">
                      {!n.read && (
                        <Button size="sm" variant="ghost" onClick={() => markRead(n.id)}>
                          Прочитано
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" aria-label="Удалить уведомление" onClick={() => remove(n.id)}>
                        ✕
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )
          }}
        </QueryState>
      </Card>
    </>
  )
}
