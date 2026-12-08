import { describe, expect, it } from 'vitest'
import { asOfChanged, createDefaultSettings, networkChanged, selectPolicy, settingsReducer, topKChanged } from './settingsSlice'

describe('settingsSlice', () => {
  it('игнорирует некорректную дату оценки', () => {
    const state = settingsReducer({ ...createDefaultSettings(), asOf: '2026-12-01' }, asOfChanged('мусор'))
    expect(state.asOf).toBe('2026-12-01')
  })

  it('ограничивает top-k и параметры сети допустимыми диапазонами', () => {
    let state = settingsReducer(createDefaultSettings(), topKChanged(99))
    expect(state.topK).toBe(20)
    state = settingsReducer(state, networkChanged({ failureRate: 140, latencyMs: -5 }))
    expect(state.network).toEqual({ failureRate: 100, latencyMs: 0 })
  })

  it('selectPolicy возвращает стабильную ссылку при неизменном значении', () => {
    const root = { settings: createDefaultSettings() }
    expect(selectPolicy(root)).toBe(selectPolicy({ settings: { ...root.settings, topK: 3 } }))
  })
})
