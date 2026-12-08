import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { getErrorMessage } from '@/shared/api'
import { authExpired, verificationCompleted } from '@/shared/model'
import { logout } from '@/entities/session'
import { sourceApi } from '@/entities/source'
import type { TemporalPolicy } from '@/entities/source'
import type { VerificationRun } from '@/entities/verification-run'
import { verificationApi } from '../api/verificationApi'
import { screenCandidates } from '../lib/screenCandidates'

/** Этапы конвейера проверки — явный конечный автомат, отображаемый в интерфейсе. */
export type PipelinePhase = 'idle' | 'retrieving' | 'verifying' | 'saving' | 'done' | 'failed'

/** Фазы, во время которых конвейер выполняется. */
const ACTIVE_PHASES: readonly PipelinePhase[] = ['retrieving', 'verifying', 'saving']

export interface VerificationState {
  draft: { question: string; category: string }
  phase: PipelinePhase
  error: string | null
  /** На каком этапе конвейер завершился ошибкой (для подсветки шага). */
  failedAt: PipelinePhase | null
  /** Последний результат текущей сессии (снимок уже сохранён на сервере). */
  lastRun: VerificationRun | null
}

const initialState: VerificationState = {
  draft: { question: '', category: '' },
  phase: 'idle',
  error: null,
  failedAt: null,
  lastRun: null,
}

export interface RunVerificationArgs {
  question: string
  category: string
  asOf: string
  topK: number
  strictMode: boolean
  policy: TemporalPolicy
}

/**
 * Оркестрация асинхронного конвейера: retrieve → verify → save → событие.
 * Каждый переход фиксируется действием phaseChanged, поэтому состояние всегда предсказуемо
 * и восстанавливается по журналу действий (Redux DevTools).
 */
export const runVerification = createAsyncThunk<VerificationRun, RunVerificationArgs, { rejectValue: string }>(
  'verification/run',
  async (args, { dispatch, rejectWithValue }) => {
    try {
      dispatch(phaseChanged('retrieving'))
      // Мутации запускаются вне хуков, поэтому их запись в state.api.mutations сбрасывается вручную
      const retrieveRequest = dispatch(
        verificationApi.endpoints.retrieveCandidates.initiate({ query: args.question, topK: args.topK, category: args.category || undefined }),
      )
      const retrieved = await retrieveRequest.unwrap().finally(() => retrieveRequest.reset())
      // Каталог нужен для поиска актуальных замен; берётся из кэша RTK Query, если уже загружен
      const catalogRequest = dispatch(sourceApi.endpoints.getSources.initiate())
      const catalog = await catalogRequest.unwrap()
      catalogRequest.unsubscribe()

      dispatch(phaseChanged('verifying'))
      const started = performance.now()
      const { candidates, summary } = screenCandidates(retrieved.candidates, catalog.items, args)
      const verificationMs = Number((performance.now() - started).toFixed(3))

      dispatch(phaseChanged('saving'))
      const saveRequest = dispatch(
        verificationApi.endpoints.saveRun.initiate({
          question: args.question,
          asOf: args.asOf,
          topK: args.topK,
          strictMode: args.strictMode,
          method: 'metadata-rules-v1',
          retrievalMs: retrieved.tookMs,
          verificationMs,
          candidates,
          summary,
        }),
      )
      const run = await saveRequest.unwrap().finally(() => saveRequest.reset())

      // Публикуем доменное событие: уведомления отреагируют, не зная об этой фиче
      dispatch(
        verificationCompleted({
          runId: run.id,
          question: run.question,
          asOf: run.asOf,
          admitted: summary.admitted,
          excluded: summary.excluded,
          uncertain: summary.flagged,
        }),
      )
      return run
    } catch (e) {
      return rejectWithValue(getErrorMessage(e))
    }
  },
  { condition: (_args, { getState }) => !ACTIVE_PHASES.includes((getState() as { verification: VerificationState }).verification.phase) },
)

const verificationSlice = createSlice({
  name: 'verification',
  initialState,
  reducers: {
    draftChanged(state, action: PayloadAction<Partial<VerificationState['draft']>>) {
      state.draft = { ...state.draft, ...action.payload }
    },
    phaseChanged(state, action: PayloadAction<PipelinePhase>) {
      state.phase = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // Вопрос и результат принадлежат пользователю: при выходе или истечении сессии они очищаются
      .addCase(logout.fulfilled, () => initialState)
      .addCase(authExpired, () => initialState)
      .addCase(runVerification.pending, (state) => {
        state.error = null
        state.failedAt = null
      })
      .addCase(runVerification.fulfilled, (state, { payload }) => {
        state.phase = 'done'
        state.lastRun = payload
      })
      .addCase(runVerification.rejected, (state, action) => {
        if (action.meta.condition) return
        state.failedAt = state.phase === 'idle' || state.phase === 'done' || state.phase === 'failed' ? 'retrieving' : state.phase
        state.phase = 'failed'
        state.error = action.payload ?? action.error.message ?? 'Проверка не выполнена'
      })
  },
})

export const verificationReducer = verificationSlice.reducer
export const { draftChanged, phaseChanged } = verificationSlice.actions

type WithVerification = { verification: VerificationState }
export const selectVerification = (state: WithVerification) => state.verification
export const selectIsRunning = (state: WithVerification) => ACTIVE_PHASES.includes(state.verification.phase)
