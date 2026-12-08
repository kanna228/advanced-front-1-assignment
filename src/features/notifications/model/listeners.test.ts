import { describe, expect, it } from 'vitest'
import { describeVerification } from './listeners'

describe('describeVerification', () => {
  it('предупреждает, если были исключённые источники', () => {
    const n = describeVerification({ runId: 'r1', question: 'Срок?', asOf: '2026-12-01', admitted: 2, excluded: 3, uncertain: 1 })
    expect(n.severity).toBe('warning')
    expect(n.title).toBe('Из контекста исключено 3 источника')
    expect(n.link).toBe('/verification/runs/r1')
  })

  it('сообщает об успехе, если контекст актуален', () => {
    const n = describeVerification({ runId: 'r2', question: 'Срок?', asOf: '2026-12-01', admitted: 4, excluded: 0, uncertain: 0 })
    expect(n).toMatchObject({ severity: 'success', title: 'Контекст актуален' })
  })
})
