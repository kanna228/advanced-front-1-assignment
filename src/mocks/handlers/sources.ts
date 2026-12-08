import { http, HttpResponse } from 'msw'
import type { SourceInput } from '@/entities/source'
import { db, newId, persist } from '../db'
import { currentUser, error, simulateNetwork } from '../http'
import { validateSourcePayload } from './validateSource'

const visible = () => db.sources.filter((s) => !s.isDeleted)
const strip = <T extends { isDeleted?: boolean }>({ isDeleted: _deleted, ...rest }: T) => rest

function requireAdmin(request: Request) {
  const user = currentUser(request)
  if (!user) return error(401, 'Требуется вход в систему')
  if (user.role !== 'admin') return error(403, 'Изменять каталог может только администратор')
  return null
}

export const sourceHandlers = [
  http.get('*/api/sources', async () => {
    const failure = await simulateNetwork()
    if (failure) return failure
    const items = visible().map(strip)
    return HttpResponse.json({ items, total: items.length })
  }),

  http.get('*/api/sources/:id', async ({ params }) => {
    const failure = await simulateNetwork()
    if (failure) return failure
    const source = visible().find((s) => s.id === params.id)
    return source ? HttpResponse.json(strip(source)) : error(404, 'Источник не найден')
  }),

  http.post('*/api/sources', async ({ request }) => {
    const failure = (await simulateNetwork()) ?? requireAdmin(request)
    if (failure) return failure
    const body = (await request.json().catch(() => ({}))) as Partial<SourceInput>
    const issues = validateSourcePayload(body, false)
    if (issues.length) return error(400, 'Ошибка валидации', issues)
    const now = new Date().toISOString()
    const source = {
      id: newId('src'),
      title: body.title!.trim(),
      description: body.description!.trim(),
      category: body.category!,
      tags: body.tags ?? [],
      sourceUrl: body.sourceUrl!,
      publisher: body.publisher!,
      version: body.version || '1.0',
      sourceGroup: body.sourceGroup || null,
      publishedAt: body.publishedAt!,
      validFrom: body.validFrom ?? body.publishedAt!,
      validUntil: body.validUntil ?? null,
      verifiedAt: body.verifiedAt ?? null,
      supersededAt: body.supersededAt ?? null,
      retractedAt: body.retractedAt ?? null,
      reviewAfterDays: body.reviewAfterDays ?? null,
      createdAt: now,
      updatedAt: now,
    }
    db.sources.push(source)
    persist()
    return HttpResponse.json(source, { status: 201 })
  }),

  http.patch('*/api/sources/:id', async ({ request, params }) => {
    const failure = (await simulateNetwork()) ?? requireAdmin(request)
    if (failure) return failure
    const source = visible().find((s) => s.id === params.id)
    if (!source) return error(404, 'Источник не найден')
    const body = (await request.json().catch(() => ({}))) as Partial<SourceInput>
    const merged = { ...source, ...body }
    const issues = validateSourcePayload({ ...body, validFrom: merged.validFrom, validUntil: merged.validUntil }, true)
    if (issues.length) return error(400, 'Ошибка валидации', issues)
    Object.assign(source, body, { id: source.id, updatedAt: new Date().toISOString() })
    persist()
    return HttpResponse.json(strip(source))
  }),

  http.delete('*/api/sources/:id', async ({ request, params }) => {
    const failure = (await simulateNetwork()) ?? requireAdmin(request)
    if (failure) return failure
    const source = visible().find((s) => s.id === params.id)
    if (!source) return error(404, 'Источник не найден')
    source.isDeleted = true // мягкое удаление: сохранённые проверки продолжают ссылаться на источник
    persist()
    return new HttpResponse(null, { status: 204 })
  }),
]
