import { describe, expect, it } from 'vitest'
import { logout } from '@/entities/session'
import { authExpired } from '@/shared/model'
import { draftChanged, phaseChanged, runVerification, verificationReducer } from './verificationSlice'
import type { VerificationState } from './verificationSlice'

const args = { question: 'q', category: '', asOf: '2026-12-01', topK: 5, strictMode: false, policy: { defaultReviewAfterDays: 180 } }
const initial = verificationReducer(undefined, { type: '@@init' }) as VerificationState

describe('verificationSlice', () => {
  it('проходит этапы конвейера в заданном порядке', () => {
    const phases = ['retrieving', 'verifying', 'saving'] as const
    let state = initial
    for (const phase of phases) {
      state = verificationReducer(state, phaseChanged(phase))
      expect(state.phase).toBe(phase)
    }
  })

  it('rejected переводит в failed и сохраняет текст ошибки', () => {
    const state = verificationReducer(initial, runVerification.rejected(null, 'r', args, 'Сервис недоступен'))
    expect(state).toMatchObject({ phase: 'failed', error: 'Сервис недоступен', failedAt: 'retrieving' })
  })

  it('черновик вопроса обновляется частично', () => {
    const state = verificationReducer(initial, draftChanged({ question: 'Какой срок?' }))
    expect(state.draft).toEqual({ question: 'Какой срок?', category: '' })
  })

  it('выход и истечение сессии очищают вопрос и результат', () => {
    const dirty = verificationReducer(verificationReducer(initial, draftChanged({ question: 'секрет' })), phaseChanged('done'))
    expect(verificationReducer(dirty, logout.fulfilled(undefined, 'r'))).toEqual(initial)
    expect(verificationReducer(dirty, authExpired())).toEqual(initial)
  })
})
