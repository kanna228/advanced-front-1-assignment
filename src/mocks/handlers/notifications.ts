import { http, HttpResponse } from 'msw'
import { db, newId, persist } from '../db'
import type { MockNotification } from '../db'
import { currentUser, error, simulateNetwork } from '../http'

export const notificationHandlers = [
  http.get('*/api/notifications', async ({ request }) => {
    // Уведомления опрашиваются фоном: сбой здесь не имитируем, чтобы не засорять демонстрацию
    await simulateNetwork({ canFail: false })
    const user = currentUser(request)
    if (!user) return error(401, 'Требуется вход в систему')
    const items = db.notifications.filter((n) => n.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return HttpResponse.json({ items, unread: items.filter((n) => !n.read).length })
  }),

  http.post('*/api/notifications', async ({ request }) => {
    await simulateNetwork({ canFail: false })
    const user = currentUser(request)
    if (!user) return error(401, 'Требуется вход в систему')
    const body = (await request.json().catch(() => null)) as Partial<MockNotification> | null
    if (!body?.title || !body.message) return error(400, 'Ошибка валидации', [{ field: 'title', message: 'Обязательное поле' }])
    const notification: MockNotification = {
      id: newId('ntf'),
      userId: user.id,
      kind: body.kind ?? 'system',
      severity: body.severity ?? 'info',
      title: body.title,
      message: body.message,
      link: body.link ?? null,
      read: false,
      createdAt: new Date().toISOString(),
    }
    db.notifications.push(notification)
    persist()
    return HttpResponse.json(notification, { status: 201 })
  }),

  http.post('*/api/notifications/read-all', async ({ request }) => {
    await simulateNetwork({ canFail: false })
    const user = currentUser(request)
    if (!user) return error(401, 'Требуется вход в систему')
    db.notifications.filter((n) => n.userId === user.id).forEach((n) => (n.read = true))
    persist()
    return new HttpResponse(null, { status: 204 })
  }),

  http.patch('*/api/notifications/:id', async ({ request, params }) => {
    await simulateNetwork({ canFail: false })
    const user = currentUser(request)
    if (!user) return error(401, 'Требуется вход в систему')
    const notification = db.notifications.find((n) => n.id === params.id && n.userId === user.id)
    if (!notification) return error(404, 'Уведомление не найдено')
    const body = (await request.json().catch(() => ({}))) as { read?: boolean }
    notification.read = body.read ?? true
    persist()
    return HttpResponse.json(notification)
  }),

  http.delete('*/api/notifications/:id', async ({ request, params }) => {
    await simulateNetwork({ canFail: false })
    const user = currentUser(request)
    if (!user) return error(401, 'Требуется вход в систему')
    db.notifications = db.notifications.filter((n) => !(n.id === params.id && n.userId === user.id))
    persist()
    return new HttpResponse(null, { status: 204 })
  }),
]
