import { describe, expect, it } from 'vitest'
import { authExpired } from '@/shared/model'
import { initialSessionState, login, logout, restoreSession, sessionReducer } from './sessionSlice'

const user = { id: 'u1', email: 'a@b.test', name: 'A', role: 'researcher' as const, interests: [] }

describe('sessionSlice — предсказуемые переходы состояния', () => {
  it('pending → authenticating, fulfilled → authenticated', () => {
    let state = sessionReducer(initialSessionState, login.pending('r1', { email: '', password: '' }))
    expect(state.status).toBe('authenticating')
    state = sessionReducer(state, login.fulfilled({ user, token: 't', expiresIn: 7200 }, 'r1', { email: '', password: '' }))
    expect(state).toMatchObject({ status: 'authenticated', token: 't', user, error: null })
  })

  it('rejected возвращает в anonymous с текстом ошибки', () => {
    const state = sessionReducer(initialSessionState, login.rejected(null, 'r1', { email: '', password: '' }, 'Неверный пароль'))
    expect(state).toMatchObject({ status: 'anonymous', error: 'Неверный пароль', token: null })
  })

  it('неудачное восстановление сессии очищает токен', () => {
    const withToken = { ...initialSessionState, token: 'old', status: 'restoring' as const }
    const state = sessionReducer(withToken, restoreSession.rejected(null, 'r2', undefined, 'expired'))
    expect(state.token).toBeNull()
    expect(state.status).toBe('anonymous')
  })

  it('событие authExpired и выход сбрасывают сессию', () => {
    const authed = { ...initialSessionState, token: 't', user, status: 'authenticated' as const }
    expect(sessionReducer(authed, authExpired()).error).toMatch(/истекла/)
    expect(sessionReducer(authed, logout.fulfilled(undefined, 'r3'))).toEqual(initialSessionState)
  })
})
