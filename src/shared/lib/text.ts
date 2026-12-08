/** Склонение существительного по числу: plural(5, ['источник', 'источника', 'источников']). */
export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100
  const last = abs % 10
  if (abs > 10 && abs < 20) return forms[2]
  if (last > 1 && last < 5) return forms[1]
  if (last === 1) return forms[0]
  return forms[2]
}

export const percent = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0)

const STOP_WORDS = new Set([
  'как', 'какой', 'какая', 'какие', 'какое', 'каков', 'для', 'что', 'это', 'при', 'или', 'так', 'над', 'под', 'про', 'если',
  'чем', 'ли', 'на', 'по', 'во', 'со', 'из', 'от', 'до', 'за', 'не', 'есть', 'сейчас', 'нужно', 'можно', 'the', 'and', 'for',
])

/** Токены запроса для простого лексического поиска: буквы и цифры любого алфавита, без стоп-слов. */
export function tokenize(text: string): string[] {
  return [...new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])].filter((t) => t.length > 1 && !STOP_WORDS.has(t))
}

/**
 * Грубое сравнение словоформ для русского языка без словаря: слова совпадают,
 * если их общий префикс не короче 4 символов и отличается от более короткого слова не более чем на 3 символа
 * («журналов» ~ «журналы», «чанков» ~ «чанкинг»). Короткие слова сравниваются точно.
 */
export function wordsMatch(a: string, b: string): boolean {
  if (a === b) return true
  const min = Math.min(a.length, b.length)
  if (min < 4) return false
  let p = 0
  while (p < min && a[p] === b[p]) p += 1
  return p >= 4 && p >= min - 3
}
