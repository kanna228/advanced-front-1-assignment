import { createDefaultSettings } from '@/entities/settings'
import type { SettingsState } from '@/entities/settings'
import { initialSessionState } from '@/entities/session'
import type { SessionState } from '@/entities/session'
import { loadJson, saveJson, todayIso } from '@/shared/lib'

const KEY = 'chronicle-studio:state'

interface PersistedState {
  token: string | null
  settings: Partial<SettingsState>
}

/** Что восстанавливаем при запуске: только токен (пользователь перечитывается с сервера) и настройки. */
export function loadPreloadedState(): { session: SessionState; settings: SettingsState } {
  const saved = loadJson<PersistedState>(KEY)
  const defaults = createDefaultSettings()
  return {
    session: saved?.token ? { ...initialSessionState, token: saved.token, status: 'restoring' } : initialSessionState,
    settings: { ...defaults, ...saved?.settings, network: { ...defaults.network, ...saved?.settings?.network } },
  }
}

export function savePersistedState(state: { session: SessionState; settings: SettingsState }): void {
  // Дата оценки сохраняется, только если пользователь сдвинул её вручную. Иначе при открытии
  // на следующий день статусы считались бы на вчерашнюю дату.
  const { asOf, ...rest } = state.settings
  const settings: Partial<SettingsState> = asOf === todayIso() ? rest : state.settings
  saveJson(KEY, { token: state.session.token, settings } satisfies PersistedState)
}
