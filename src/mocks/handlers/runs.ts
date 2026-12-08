import { http, HttpResponse } from 'msw'
import type { NewVerificationRun, VerificationRun } from '@/entities/verification-run'
import { db, newId, persist } from '../db'
import { currentUser, error, simulateNetwork } from '../http'

export const runHandlers = [
  http.get('*/api/verification-runs', async ({ request }) => {
    const failure = await simulateNetwork()
    if (failure) return failure
    const user = currentUser(request)
    if (!user) return error(401, 'Требуется вход в систему')
    const limit = Number(new URL(request.url).searchParams.get('limit') ?? 50)
    const own = db.runs.filter((r) => r.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return HttpResponse.json({ items: own.slice(0, limit), total: own.length })
  }),

  http.get('*/api/verification-runs/:id', async ({ request, params }) => {
    const failure = await simulateNetwork()
    if (failure) return failure
    const user = currentUser(request)
    if (!user) return error(401, 'Требуется вход в систему')
    const run = db.runs.find((r) => r.id === params.id && r.userId === user.id)
    return run ? HttpResponse.json(run) : error(404, 'Проверка не найдена')
  }),

  http.post('*/api/verification-runs', async ({ request }) => {
    const failure = await simulateNetwork()
    if (failure) return failure
    const user = currentUser(request)
    if (!user) return error(401, 'Требуется вход в систему')
    const body = (await request.json().catch(() => null)) as NewVerificationRun | null
    if (!body?.question || !Array.isArray(body.candidates) || !body.summary) return error(400, 'Некорректный снимок проверки')
    const run: VerificationRun = { ...body, id: newId('run'), userId: user.id, createdAt: new Date().toISOString() }
    db.runs.push(run)
    persist()
    return HttpResponse.json(run, { status: 201 })
  }),
]
