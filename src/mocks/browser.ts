import { setupWorker } from 'msw/browser'
import { enablePersistence } from './db'
import { handlers } from './handlers'

export { mockControl } from './control'
export type { MockControl } from './control'

/** Запуск mock API в браузере: Service Worker перехватывает fetch-запросы к /api. */
export async function startMockApi(): Promise<void> {
  enablePersistence()
  await setupWorker(...handlers).start({
    onUnhandledRequest: 'bypass',
    quiet: true,
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  })
}
