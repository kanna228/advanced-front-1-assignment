import { selectNetwork } from '@/entities/settings'
import type { AppStore } from '../store/store'

/**
 * Мост между настройками и mock API: настройки не знают о mock-сервере,
 * а mock-сервер не знает о Redux. Связь создаётся здесь, в корне приложения.
 */
export function connectMockControl(store: AppStore, control: { set(next: { latencyMs: number; failureRate: number }): void }) {
  let previous = selectNetwork(store.getState())
  control.set(previous)
  return store.subscribe(() => {
    const next = selectNetwork(store.getState())
    if (next !== previous) {
      previous = next
      control.set(next)
    }
  })
}
