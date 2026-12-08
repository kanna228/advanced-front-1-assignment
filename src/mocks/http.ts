import { delay, HttpResponse } from 'msw'
import { db } from './db'
import type { SeedUser } from './seed'
import { mockControl } from './control'

export const error = (status: number, message: string, details?: { field: string; message: string }[]) =>
  HttpResponse.json({ error: message, ...(details ? { details } : {}) }, { status })

/** Задержка и (опционально) случайный сбой — чтобы в интерфейсе были видны loading и error. */
export async function simulateNetwork({ canFail = true } = {}): Promise<Response | null> {
  if (mockControl.latencyMs > 0) await delay(mockControl.latencyMs)
  if (canFail && mockControl.failureRate > 0 && Math.random() * 100 < mockControl.failureRate) {
    return error(503, 'Сервис временно недоступен (имитация сбоя сети)')
  }
  return null
}

export function currentUser(request: Request): SeedUser | null {
  const header = request.headers.get('Authorization') ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  const userId = token ? db.tokens[token] : undefined
  return db.users.find((u) => u.id === userId) ?? null
}

export const publicUser = ({ password: _password, ...user }: SeedUser) => user
