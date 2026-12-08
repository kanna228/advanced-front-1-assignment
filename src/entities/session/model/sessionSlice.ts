import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { baseApi, HttpError, requestJson } from '@/shared/api'
import { authExpired } from '@/shared/model'
import type { AuthResponse, Credentials, User } from './types'

/**
 * Состояние сессии — явный конечный автомат:
 * anonymous → authenticating → authenticated | anonymous(error); restoring при старте с сохранённым токеном.
 */
export type SessionStatus = 'anonymous' | 'authenticating' | 'restoring' | 'authenticated'

export interface SessionState {
  token: string | null
  user: User | null
  status: SessionStatus
  error: string | null
}

export const initialSessionState: SessionState = { token: null, user: null, status: 'anonymous', error: null }

const messageOf = (e: unknown) => (e instanceof HttpError ? e.message : 'Не удалось выполнить вход')

/** Асинхронный вход: pending/fulfilled/rejected обрабатываются в extraReducers. */
export const login = createAsyncThunk<AuthResponse, Credentials, { rejectValue: string }>('session/login', async (credentials, { rejectWithValue }) => {
  try {
    return await requestJson<AuthResponse>('/auth/login', { method: 'POST', body: credentials })
  } catch (e) {
    return rejectWithValue(messageOf(e))
  }
})

/** Восстановление сессии по сохранённому токену при запуске приложения. */
export const restoreSession = createAsyncThunk<User, void, { state: { session: SessionState }; rejectValue: string }>(
  'session/restore',
  async (_, { getState, rejectWithValue }) => {
    try {
      return await requestJson<User>('/users/me', { token: getState().session.token })
    } catch (e) {
      return rejectWithValue(messageOf(e))
    }
  },
  { condition: (_, { getState }) => Boolean(getState().session.token) },
)

/** Выход: сначала очищаем кэш RTK Query, чтобы данные одного пользователя не увидел другой. */
export const logout = createAsyncThunk('session/logout', async (_, { dispatch }) => {
  dispatch(baseApi.util.resetApiState())
})

const sessionSlice = createSlice({
  name: 'session',
  initialState: initialSessionState,
  reducers: {
    userUpdated(state, action: PayloadAction<User>) {
      state.user = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'authenticating'
        state.error = null
      })
      .addCase(login.fulfilled, (state, { payload }) => {
        state.status = 'authenticated'
        state.token = payload.token
        state.user = payload.user
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'anonymous'
        state.error = action.payload ?? 'Не удалось выполнить вход'
      })
      .addCase(restoreSession.pending, (state) => {
        state.status = 'restoring'
      })
      .addCase(restoreSession.fulfilled, (state, { payload }) => {
        state.status = 'authenticated'
        state.user = payload
      })
      .addCase(restoreSession.rejected, (state, action) => {
        if (action.meta.condition) return
        Object.assign(state, initialSessionState)
      })
      .addCase(logout.fulfilled, () => initialSessionState)
      .addCase(authExpired, () => ({ ...initialSessionState, error: 'Сессия истекла, войдите снова' }))
  },
  selectors: {
    selectSession: (state) => state,
    selectCurrentUser: (state) => state.user,
    selectIsAuthenticated: (state) => state.status === 'authenticated',
    selectIsAdmin: (state) => state.user?.role === 'admin',
    selectSessionStatus: (state) => state.status,
    selectSessionError: (state) => state.error,
  },
})

export const sessionReducer = sessionSlice.reducer
export const { userUpdated } = sessionSlice.actions
export const { selectSession, selectCurrentUser, selectIsAuthenticated, selectIsAdmin, selectSessionStatus, selectSessionError } = sessionSlice.selectors
