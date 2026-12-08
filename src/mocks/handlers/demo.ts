import { http, HttpResponse } from 'msw'
import { resetDb } from '../db'
import { currentUser, error } from '../http'

export const demoHandlers = [
  http.post('*/api/demo/reset', ({ request }) => {
    if (!currentUser(request)) return error(401, 'Требуется вход в систему')
    resetDb()
    return HttpResponse.json({ reset: true })
  }),
]
