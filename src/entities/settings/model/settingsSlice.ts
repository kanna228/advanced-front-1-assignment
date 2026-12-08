import { createSelector, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { todayIso } from '@/shared/lib'

export type Theme = 'light' | 'dark' | 'system'

export interface NetworkSimulation {
  /** Дополнительная задержка mock API, мс — чтобы были видны состояния загрузки. */
  latencyMs: number
  /** Доля запросов, завершающихся ошибкой 503, % — чтобы продемонстрировать состояния ошибки. */
  failureRate: number
}

export interface SettingsState {
  /** Глобальная «дата оценки» (valid time): на неё вычисляется статус всех источников. */
  asOf: string
  /** Строгий режим: источники со статусом «требует проверки» тоже исключаются из контекста. */
  strictMode: boolean
  /** Сколько кандидатов извлекать для вопроса (top-k). */
  topK: number
  /** Политика по умолчанию: срок годности проверки в днях. */
  defaultReviewAfterDays: number
  theme: Theme
  network: NetworkSimulation
}

export const createDefaultSettings = (): SettingsState => ({
  asOf: todayIso(),
  strictMode: false,
  topK: 8,
  defaultReviewAfterDays: 180,
  theme: 'system',
  network: { latencyMs: 350, failureRate: 0 },
})

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(value)))

const settingsSlice = createSlice({
  name: 'settings',
  initialState: createDefaultSettings,
  reducers: {
    asOfChanged(state, action: PayloadAction<string>) {
      if (!Number.isNaN(Date.parse(action.payload))) state.asOf = action.payload
    },
    asOfResetToToday(state) {
      state.asOf = todayIso()
    },
    strictModeChanged(state, action: PayloadAction<boolean>) {
      state.strictMode = action.payload
    },
    topKChanged(state, action: PayloadAction<number>) {
      state.topK = clamp(action.payload, 1, 20)
    },
    reviewPolicyChanged(state, action: PayloadAction<number>) {
      state.defaultReviewAfterDays = clamp(action.payload, 7, 3650)
    },
    themeChanged(state, action: PayloadAction<Theme>) {
      state.theme = action.payload
    },
    networkChanged(state, action: PayloadAction<Partial<NetworkSimulation>>) {
      const next = { ...state.network, ...action.payload }
      state.network = { latencyMs: clamp(next.latencyMs, 0, 5000), failureRate: clamp(next.failureRate, 0, 100) }
    },
    settingsReset: () => createDefaultSettings(),
  },
})

export const settingsReducer = settingsSlice.reducer
export const { asOfChanged, asOfResetToToday, strictModeChanged, topKChanged, reviewPolicyChanged, themeChanged, networkChanged, settingsReset } =
  settingsSlice.actions

type WithSettings = { settings: SettingsState }
export const selectSettings = (state: WithSettings) => state.settings
export const selectAsOf = (state: WithSettings) => state.settings.asOf
export const selectStrictMode = (state: WithSettings) => state.settings.strictMode
export const selectTopK = (state: WithSettings) => state.settings.topK
export const selectTheme = (state: WithSettings) => state.settings.theme
export const selectNetwork = (state: WithSettings) => state.settings.network
/** Мемоизированный объект политики: ссылка меняется только при смене значения (важно для useMemo). */
export const selectPolicy = createSelector([(state: WithSettings) => state.settings.defaultReviewAfterDays], (defaultReviewAfterDays) => ({
  defaultReviewAfterDays,
}))
