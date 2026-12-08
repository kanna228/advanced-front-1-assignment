/** Конфигурация окружения. Единственное место, где читаются переменные Vite. */
export const env = {
  useMocks: import.meta.env.VITE_USE_MOCKS !== 'false',
  apiUrl: (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, ''),
} as const
