import { describe, expect, it } from 'vitest'
import { emptySourceForm, toSourceInput, validateSourceForm } from './sourceForm'

const valid = {
  ...emptySourceForm('2026-12-01'),
  title: 'Новый регламент',
  description: 'Описание нового регламента',
  publisher: 'Каталог',
  sourceUrl: 'https://example.org/doc',
}

describe('форма источника', () => {
  it('принимает корректные значения', () => {
    expect(validateSourceForm(valid)).toEqual({})
  })

  it('проверяет согласованность временного интервала', () => {
    const errors = validateSourceForm({ ...valid, validFrom: '2026-12-01', validUntil: '2026-11-01', supersededAt: '2026-01-01' })
    expect(errors.validUntil).toBeDefined()
    expect(errors.supersededAt).toBeDefined()
  })

  it('преобразует строки формы в доменную модель', () => {
    const input = toSourceInput({ ...valid, tags: ' RAG,  поиск ,', reviewAfterDays: '', sourceGroup: ' ' })
    expect(input.tags).toEqual(['rag', 'поиск'])
    expect(input.reviewAfterDays).toBeNull()
    expect(input.sourceGroup).toBeNull()
    expect(input.validFrom).toBe('2026-12-01T00:00:00.000Z')
  })
})
