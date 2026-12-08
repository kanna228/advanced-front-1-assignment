import { createAction } from '@reduxjs/toolkit'

/**
 * Доменные события — контракт между независимыми фичами.
 * Фича-источник публикует событие, фича-подписчик реагирует на него через listener middleware.
 * Ни одна из них не импортирует другую: обе знают только об этом файле.
 */
export interface VerificationCompletedPayload {
  runId: string
  question: string
  asOf: string
  admitted: number
  excluded: number
  uncertain: number
}

export interface SourceChangedPayload {
  sourceId: string
  title: string
  change: 'created' | 'updated' | 'deleted' | 'reverified'
}

export const verificationCompleted = createAction<VerificationCompletedPayload>('events/verificationCompleted')
export const sourceChanged = createAction<SourceChangedPayload>('events/sourceChanged')
/** Сервер ответил 401 на запрос с токеном: сессия истекла. */
export const authExpired = createAction('events/authExpired')
