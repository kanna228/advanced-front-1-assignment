import { describe, expect, it } from 'vitest'
import { createAppStore } from '@/app/store/store'
import { login, logout } from '@/entities/session'
import { sourceApi } from '@/entities/source'
import { mockControl } from '@/mocks/node'
import { sourceMutationsApi } from '@/features/sources/api/sourceMutations'
import { draftChanged } from '@/features/verification/model/verificationSlice'

const selectFaq = (store: ReturnType<typeof createAppStore>) =>
  sourceApi.endpoints.getSources.select()(store.getState()).data?.items.find((s) => s.id === 'src-faq')

describe('оптимистичные обновления и сброс состояния (store + RTK Query + mock API)', () => {
  it('при ошибке сервера оптимистичное изменение откатывается и показывается тост', async () => {
    const store = createAppStore()
    await store.dispatch(login({ email: 'admin@example.test', password: 'AdminDemo!2026' })).unwrap()
    const list = store.dispatch(sourceApi.endpoints.getSources.initiate())
    await list.unwrap()
    const before = selectFaq(store)!.verifiedAt

    mockControl.set({ latencyMs: 0, failureRate: 100 })
    const verifiedAt = new Date().toISOString()
    const request = store.dispatch(sourceMutationsApi.endpoints.updateSource.initiate({ id: 'src-faq', patch: { verifiedAt }, change: 'reverified' }))
    // кэш изменён сразу, до ответа сервера
    expect(selectFaq(store)!.verifiedAt).toBe(verifiedAt)

    await expect(request.unwrap()).rejects.toBeTruthy()
    expect(selectFaq(store)!.verifiedAt).toBe(before)
    expect(store.getState().toasts.at(-1)).toMatchObject({ tone: 'error', title: 'Операция не выполнена' })
    request.reset()
    list.unsubscribe()
  })

  it('выход очищает черновик проверки и тосты прошлого пользователя', async () => {
    const store = createAppStore()
    await store.dispatch(login({ email: 'student@example.test', password: 'StudentDemo!2026' })).unwrap()
    store.dispatch(draftChanged({ question: 'вопрос первого пользователя' }))
    await store.dispatch(logout())
    expect(store.getState().verification.draft.question).toBe('')
    expect(store.getState().toasts).toEqual([])
  })
})
