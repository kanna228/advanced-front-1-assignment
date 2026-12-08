import { http, HttpResponse } from 'msw'
import { db, newId, persist } from '../db'
import { currentUser, error, publicUser, simulateNetwork } from '../http'

export const authHandlers = [
  http.post('*/api/auth/login', async ({ request }) => {
    await simulateNetwork({ canFail: false })
    const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null
    if (!body?.email || !body.password) {
      return error(400, 'Укажите email и пароль', [
        ...(!body?.email ? [{ field: 'email', message: 'Обязательное поле' }] : []),
        ...(!body?.password ? [{ field: 'password', message: 'Обязательное поле' }] : []),
      ])
    }
    const user = db.users.find((u) => u.email.toLowerCase() === body.email!.trim().toLowerCase())
    if (!user || user.password !== body.password) return error(401, 'Неверный email или пароль')
    const token = newId('token')
    db.tokens[token] = user.id
    persist()
    return HttpResponse.json({ user: publicUser(user), token, expiresIn: 7200 })
  }),

  http.get('*/api/users/me', async ({ request }) => {
    const failure = await simulateNetwork({ canFail: false })
    if (failure) return failure
    const user = currentUser(request)
    return user ? HttpResponse.json(publicUser(user)) : error(401, 'Требуется вход в систему')
  }),

  http.patch('*/api/users/me', async ({ request }) => {
    const failure = await simulateNetwork()
    if (failure) return failure
    const user = currentUser(request)
    if (!user) return error(401, 'Требуется вход в систему')
    const body = (await request.json().catch(() => ({}))) as { name?: string; interests?: string[] }
    const name = body.name?.trim()
    if (name !== undefined && (name.length < 2 || name.length > 60)) {
      return error(400, 'Ошибка валидации', [{ field: 'name', message: 'Имя должно содержать от 2 до 60 символов' }])
    }
    if (body.interests && (!Array.isArray(body.interests) || body.interests.length > 10)) {
      return error(400, 'Ошибка валидации', [{ field: 'interests', message: 'Не более 10 интересов' }])
    }
    if (name) user.name = name
    if (body.interests) user.interests = body.interests
    persist()
    return HttpResponse.json(publicUser(user))
  }),
]
