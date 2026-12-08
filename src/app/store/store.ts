import { combineReducers, configureStore, createListenerMiddleware } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import { baseApi } from '@/shared/api'
import { sessionReducer } from '@/entities/session'
import { settingsReducer } from '@/entities/settings'
import { registerNotificationListeners, toastsReducer } from '@/features/notifications'
import { verificationReducer } from '@/features/verification'
import { loadPreloadedState, savePersistedState } from './persistence'

/**
 * Корень приложения собирает редьюсеры всех модулей. Состав стора:
 *  - api — кэш серверных данных (RTK Query): источники, проверки, уведомления;
 *  - session, settings — глобальное клиентское состояние (entities);
 *  - verification, toasts — состояние отдельных фич.
 */
const rootReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  session: sessionReducer,
  settings: settingsReducer,
  verification: verificationReducer,
  toasts: toastsReducer,
})

export type RootState = ReturnType<typeof rootReducer>

function buildStore(preloadedState: Partial<RootState> | undefined, listenerMiddleware: ReturnType<typeof createListenerMiddleware>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) => getDefault().prepend(listenerMiddleware.middleware).concat(baseApi.middleware),
  })
}

export type AppStore = ReturnType<typeof buildStore>
export type AppDispatch = AppStore['dispatch']

/** Фабрика стора: один и тот же код для приложения и для изолированных тестов. */
export function createAppStore(options: { preloadedState?: Partial<RootState>; persist?: boolean } = {}): AppStore {
  const listenerMiddleware = createListenerMiddleware()
  const store = buildStore(options.preloadedState, listenerMiddleware)
  // Регистрация реакций фич на доменные события: связывание модулей происходит только здесь, в app-слое
  registerNotificationListeners(listenerMiddleware.startListening.withTypes<RootState, AppDispatch>())
  setupListeners(store.dispatch)

  if (options.persist) {
    let previous = { session: store.getState().session, settings: store.getState().settings }
    store.subscribe(() => {
      const { session, settings } = store.getState()
      if (session.token !== previous.session.token || settings !== previous.settings) {
        previous = { session, settings }
        savePersistedState(previous)
      }
    })
  }
  return store
}

export const store = createAppStore({ preloadedState: loadPreloadedState(), persist: true })
