/** Параметры имитации сети. Управляются со страницы настроек через мост в слое app. */
export const mockControl = {
  latencyMs: 0,
  failureRate: 0,
  set(next: { latencyMs: number; failureRate: number }) {
    this.latencyMs = next.latencyMs
    this.failureRate = next.failureRate
  },
}
export type MockControl = typeof mockControl
