import { createSlice, nanoid } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { authExpired } from '@/shared/model'
import { logout } from '@/entities/session'

export interface Toast {
  id: string
  tone: 'info' | 'success' | 'warning' | 'error'
  title: string
  message?: string
  link?: string
}

/** Всплывающие сообщения — короткоживущее UI-состояние; максимум 4 одновременно. */
const toastSlice = createSlice({
  name: 'toasts',
  initialState: [] as Toast[],
  reducers: {
    toastShown: {
      reducer(state, action: PayloadAction<Toast>) {
        state.push(action.payload)
        if (state.length > 4) state.shift()
      },
      prepare: (toast: Omit<Toast, 'id'>) => ({ payload: { ...toast, id: nanoid() } }),
    },
    toastDismissed(state, action: PayloadAction<string>) {
      return state.filter((t) => t.id !== action.payload)
    },
  },
  extraReducers: (builder) => {
    // Сообщения прошлого пользователя не показываются следующему. Тост «Сессия истекла»
    // добавляет listener уже после этого сброса.
    builder.addCase(logout.fulfilled, () => [] as Toast[]).addCase(authExpired, () => [] as Toast[])
  },
})

export const toastsReducer = toastSlice.reducer
export const { toastShown, toastDismissed } = toastSlice.actions
export const selectToasts = (state: { toasts: Toast[] }) => state.toasts
