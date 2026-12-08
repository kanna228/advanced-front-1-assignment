import { describe, expect, it } from 'vitest'
import { createAppStore } from '@/app/store/store'
import { login } from '@/entities/session'
import { runApi } from '@/entities/verification-run'
import { mockControl } from '@/mocks/node'
import { draftChanged, runVerification } from '@/features/verification/model/verificationSlice'
import { addDays, todayIso } from '@/shared/lib'

const policy = { defaultReviewAfterDays: 180 }
const waitFor = async (check: () => boolean, timeout = 2000) => {
  const start = Date.now()
  while (!check()) {
    if (Date.now() - start > timeout) throw new Error('timeout')
    await new Promise((r) => setTimeout(r, 10))
  }
}

async function signedInStore() {
  const store = createAppStore()
  await store.dispatch(login({ email: 'student@example.test', password: 'StudentDemo!2026' })).unwrap()
  return store
}

describe('конвейер проверки (store + RTK Query + mock API)', () => {
  it('неверный пароль переводит сессию в anonymous с ошибкой', async () => {
    const store = createAppStore()
    await store.dispatch(login({ email: 'student@example.test', password: 'wrong-password' }))
    expect(store.getState().session).toMatchObject({ status: 'anonymous', error: 'Неверный email или пароль' })
  })

  it('исключает устаревшую редакцию и предлагает замену, сохраняет снимок и уведомляет', async () => {
    const store = await signedInStore()
    store.dispatch(draftChanged({ question: 'Какой срок хранения журналов обращений с персональными данными?' }))
    const run = await store
      .dispatch(runVerification({ question: 'Какой срок хранения журналов обращений с персональными данными?', category: '', asOf: todayIso(), topK: 8, strictMode: false, policy }))
      .unwrap()

    const old = run.candidates.find((c) => c.sourceId === 'src-pd-2025')!
    const current = run.candidates.find((c) => c.sourceId === 'src-pd-2026')!
    expect(old).toMatchObject({ status: 'outdated', decision: 'excluded' })
    expect(old.replacement?.id).toBe('src-pd-2026')
    expect(current).toMatchObject({ status: 'current', decision: 'admitted' })
    expect(store.getState().verification.phase).toBe('done')

    // Снимок сохранён на «сервере»
    const runs = await store.dispatch(runApi.endpoints.getRuns.initiate({ limit: 5 })).unwrap()
    expect(runs.items[0].id).toBe(run.id)

    // Фича уведомлений отреагировала на доменное событие без прямой связи с фичей проверки
    await waitFor(() => store.getState().toasts.length > 0)
    expect(store.getState().toasts[0]).toMatchObject({ tone: 'warning', link: `/verification/runs/${run.id}` })
  })

  it('на дату в прошлом старая редакция снова актуальна (valid time)', async () => {
    const store = await signedInStore()
    const run = await store
      .dispatch(runVerification({ question: 'Срок хранения журналов обращений', category: 'Нормативные документы', asOf: addDays(todayIso(), -40), topK: 8, strictMode: false, policy }))
      .unwrap()
    expect(run.candidates.find((c) => c.sourceId === 'src-pd-2025')?.decision).toBe('admitted')
    expect(run.candidates.find((c) => c.sourceId === 'src-pd-2026')?.status).toBe('not_yet_valid')
  })

  it('сбой сети переводит конвейер в failed с понятной ошибкой', async () => {
    const store = await signedInStore()
    mockControl.set({ latencyMs: 0, failureRate: 100 })
    await store.dispatch(runVerification({ question: 'размерность эмбеддингов', category: '', asOf: todayIso(), topK: 5, strictMode: false, policy }))
    expect(store.getState().verification).toMatchObject({ phase: 'failed', failedAt: 'retrieving' })
    expect(store.getState().verification.error).toMatch(/недоступен/)
  })
})
