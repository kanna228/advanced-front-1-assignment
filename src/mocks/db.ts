import type { Source } from '@/entities/source'
import type { VerificationRun } from '@/entities/verification-run'
import { loadJson, removeKey, saveJson, todayIso } from '@/shared/lib'
import { buildSeedSources, seedUsers } from './seed'
import type { SeedUser } from './seed'

export interface MockNotification {
  id: string
  userId: string
  kind: 'verification' | 'source' | 'system'
  severity: 'info' | 'success' | 'warning'
  title: string
  message: string
  link: string | null
  read: boolean
  createdAt: string
}

export interface MockDb {
  version: number
  reference: string
  users: SeedUser[]
  sources: (Source & { isDeleted?: boolean })[]
  runs: VerificationRun[]
  notifications: MockNotification[]
  tokens: Record<string, string>
}

const STORAGE_KEY = 'chronicle-studio:mock-db'
const DB_VERSION = 4
let persistEnabled = false

export const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`

function createDb(): MockDb {
  const reference = todayIso()
  const now = new Date().toISOString()
  return {
    version: DB_VERSION,
    reference,
    users: structuredClone(seedUsers),
    sources: buildSeedSources(reference),
    runs: [],
    notifications: seedUsers.map((u) => ({
      id: newId('ntf'),
      userId: u.id,
      kind: 'system',
      severity: 'info',
      title: 'Добро пожаловать в Chronicle Studio',
      message: 'Запустите проверку RAG-контекста: система отделит актуальные источники от устаревших до передачи в модель.',
      link: '/verification',
      read: false,
      createdAt: now,
    })),
    tokens: {},
  }
}

export let db: MockDb = createDb()

/** В браузере база сохраняется в localStorage, чтобы изменения переживали перезагрузку страницы. */
export function enablePersistence(): void {
  persistEnabled = true
  const saved = loadJson<MockDb>(STORAGE_KEY)
  if (saved?.version === DB_VERSION) db = saved
  else persist()
}

export function persist(): void {
  if (persistEnabled) saveJson(STORAGE_KEY, db)
}

/** Сброс демо-данных. Активные сессии сохраняются, чтобы пользователь не вылетел из системы. */
export function resetDb(): void {
  const tokens = db.tokens
  db = createDb()
  db.tokens = tokens
  if (persistEnabled) {
    removeKey(STORAGE_KEY)
    persist()
  }
}
