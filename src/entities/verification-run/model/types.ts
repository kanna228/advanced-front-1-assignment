import type { StatusCounts, TemporalReason, TemporalStatus } from '@/entities/source'

/** Решение по кандидату: допущен в контекст, допущен с предупреждением или исключён. */
export type CandidateDecision = 'admitted' | 'flagged' | 'excluded'

export interface RunCandidate {
  sourceId: string
  title: string
  category: string
  version: string
  /** Лексическая релевантность при извлечении (0–1). */
  retrievalScore: number
  status: TemporalStatus
  confidence: number
  reasons: TemporalReason[]
  decision: CandidateDecision
  replacement: { id: string; title: string; version: string } | null
}

export interface RunSummary {
  retrieved: number
  admitted: number
  flagged: number
  excluded: number
  byStatus: StatusCounts
  /** Средняя временная уверенность допущенного контекста (0–1). */
  contextConfidence: number
}

/** Снимок проверки: сохраняется, чтобы сравнить результат после изменения метаданных. */
export interface VerificationRun {
  id: string
  userId: string
  question: string
  asOf: string
  topK: number
  strictMode: boolean
  method: 'metadata-rules-v1'
  createdAt: string
  retrievalMs: number
  verificationMs: number
  candidates: RunCandidate[]
  summary: RunSummary
}

export type NewVerificationRun = Omit<VerificationRun, 'id' | 'userId' | 'createdAt'>
