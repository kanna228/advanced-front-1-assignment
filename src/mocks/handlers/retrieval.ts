import { http, HttpResponse } from 'msw'
import type { Source } from '@/entities/source'
import { tokenize, wordsMatch } from '@/shared/lib'
import { db } from '../db'
import { currentUser, error, simulateNetwork } from '../http'

/**
 * Имитация retriever-а RAG: лексическое совпадение словоформ запроса с заголовком (вес 2),
 * тегами (1.5) и описанием (1). Retriever НЕ учитывает время — этим и занимается метод верификации.
 */
/** Кандидаты с совпадением одного второстепенного слова отбрасываются как шум. */
const MIN_SCORE = 0.1

export function retrieve(sources: Source[], query: string, topK: number, category?: string) {
  const tokens = tokenize(query)
  if (!tokens.length) return []
  const scored = sources
    .filter((s) => !category || s.category === category)
    .map((source) => {
      const fields: [string, number][] = [
        [source.title, 2],
        [source.tags.join(' '), 1.5],
        [source.description, 1],
      ]
      let score = 0
      for (const token of tokens) {
        const best = Math.max(0, ...fields.map(([text, weight]) => (tokenize(text).some((w) => wordsMatch(w, token)) ? weight : 0)))
        score += best
      }
      return { source, score: score / (tokens.length * 2) }
    })
    .filter((x) => x.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score || a.source.title.localeCompare(b.source.title))
  return scored.slice(0, topK).map((x) => ({ source: x.source, score: Number(x.score.toFixed(3)) }))
}

export const retrievalHandlers = [
  http.post('*/api/rag/retrieve', async ({ request }) => {
    const failure = await simulateNetwork()
    if (failure) return failure
    if (!currentUser(request)) return error(401, 'Требуется вход в систему')
    const body = (await request.json().catch(() => ({}))) as { query?: string; topK?: number; category?: string }
    const query = body.query?.trim() ?? ''
    if (query.length < 3) return error(400, 'Ошибка валидации', [{ field: 'query', message: 'Вопрос должен содержать минимум 3 символа' }])
    const started = performance.now()
    const candidates = retrieve(
      db.sources.filter((s) => !s.isDeleted),
      query,
      Math.min(20, Math.max(1, body.topK ?? 8)),
      body.category || undefined,
    )
    return HttpResponse.json({ query, candidates, tookMs: Number((performance.now() - started).toFixed(2)) })
  }),
]
