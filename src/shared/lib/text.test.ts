import { describe, expect, it } from 'vitest'
import { plural, tokenize, wordsMatch } from './text'

describe('text utils', () => {
  it('склоняет по числу', () => {
    expect(plural(1, ['источник', 'источника', 'источников'])).toBe('источник')
    expect(plural(3, ['источник', 'источника', 'источников'])).toBe('источника')
    expect(plural(11, ['источник', 'источника', 'источников'])).toBe('источников')
    expect(plural(25, ['источник', 'источника', 'источников'])).toBe('источников')
  })

  it('токенизирует без стоп-слов', () => {
    expect(tokenize('Какой срок хранения журналов?')).toEqual(['срок', 'хранения', 'журналов'])
  })

  it('сопоставляет словоформы', () => {
    expect(wordsMatch('журналов', 'журналы')).toBe(true)
    expect(wordsMatch('чанков', 'чанкинг')).toBe(true)
    expect(wordsMatch('срок', 'сроки')).toBe(true)
    expect(wordsMatch('модели', 'модуль')).toBe(false)
    expect(wordsMatch('api', 'apis')).toBe(false)
  })
})
