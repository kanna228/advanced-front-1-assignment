export const DAY_MS = 86_400_000

/** Дата без времени (YYYY-MM-DD) трактуется как полночь UTC — так же, как в серверном методе. */
export function toTime(value: string | null | undefined): number | null {
  if (!value) return null
  const t = new Date(value).getTime()
  return Number.isFinite(t) ? t : null
}

export function toIsoDate(value: Date | string | number): string {
  return new Date(value).toISOString().slice(0, 10)
}

export function todayIso(): string {
  return toIsoDate(Date.now())
}

export function addDays(iso: string, days: number): string {
  return toIsoDate(new Date(iso).getTime() + days * DAY_MS)
}

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })
const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']

export const formatDate = (value: string | null | undefined, empty = '—') => (value ? dateFormatter.format(new Date(value)) : empty)
export const formatDateTime = (value: string) => dateTimeFormatter.format(new Date(value))
/** Короткая подпись месяца для осей графиков: «янв ’26». */
export const formatMonth = (value: string) => {
  const d = new Date(value)
  return `${MONTHS[d.getUTCMonth()]} ’${String(d.getUTCFullYear()).slice(2)}`
}

/** Последние n месячных отметок (первое число месяца) до даты `iso` включительно. */
export function monthSeries(iso: string, n: number): string[] {
  const d = new Date(iso)
  const result: string[] = []
  for (let i = n - 1; i >= 0; i -= 1) {
    result.push(toIsoDate(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1)))
  }
  result[result.length - 1] = toIsoDate(iso)
  return result
}
