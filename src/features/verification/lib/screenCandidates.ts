import { countStatuses, findReplacement, isExcluded, verifyTemporal } from '@/entities/source'
import type { Source, TemporalPolicy } from '@/entities/source'
import type { RunCandidate, RunSummary } from '@/entities/verification-run'

export interface ScreenOptions {
  asOf: string
  policy: TemporalPolicy
  strictMode: boolean
}

/**
 * Шаг 2 конвейера — временной скрининг кандидатов перед генерацией.
 * Для каждого кандидата: статус → решение (допустить / допустить с предупреждением / исключить)
 * → для исключённых ищется действующая версия той же группы.
 * Сложность: индекс групп версий строится за один проход по каталогу O(N),
 * затем каждый из k кандидатов проверяется за O(1) и, если исключён, ищет замену за O(g)
 * в своей группе: итого O(N + k·g).
 * Чистая функция: не делает запросов и не зависит от React/Redux.
 */
export function screenCandidates(
  retrieved: { source: Source; score: number }[],
  catalog: Source[],
  { asOf, policy, strictMode }: ScreenOptions,
): { candidates: RunCandidate[]; summary: RunSummary } {
  const groups = new Map<string, Source[]>()
  for (const s of catalog) {
    if (!s.sourceGroup) continue
    const group = groups.get(s.sourceGroup)
    if (group) group.push(s)
    else groups.set(s.sourceGroup, [s])
  }
  const candidates: RunCandidate[] = retrieved.map(({ source, score }) => {
    const assessment = verifyTemporal(source, asOf, policy)
    const excluded = isExcluded(assessment.status, strictMode)
    const group = source.sourceGroup ? (groups.get(source.sourceGroup) ?? []) : []
    const replacement = excluded ? findReplacement(source, group, asOf, policy, strictMode) : null
    return {
      sourceId: source.id,
      title: source.title,
      category: source.category,
      version: source.version,
      retrievalScore: score,
      status: assessment.status,
      confidence: assessment.confidence,
      reasons: assessment.reasons,
      decision: excluded ? 'excluded' : assessment.status === 'uncertain' ? 'flagged' : 'admitted',
      replacement: replacement ? { id: replacement.id, title: replacement.title, version: replacement.version } : null,
    }
  })
  const kept = candidates.filter((c) => c.decision !== 'excluded')
  const summary: RunSummary = {
    retrieved: candidates.length,
    admitted: candidates.filter((c) => c.decision === 'admitted').length,
    flagged: candidates.filter((c) => c.decision === 'flagged').length,
    excluded: candidates.length - kept.length,
    byStatus: countStatuses(candidates),
    contextConfidence: kept.length ? Number((kept.reduce((sum, c) => sum + c.confidence, 0) / kept.length).toFixed(3)) : 0,
  }
  return { candidates, summary }
}
