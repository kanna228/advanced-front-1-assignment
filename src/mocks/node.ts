import { setupServer } from 'msw/node'
import { handlers } from './handlers'

/** Тот же mock API для интеграционных тестов в Node (Vitest). */
export const server = setupServer(...handlers)
export { resetDb, db } from './db'
export { mockControl } from './control'
