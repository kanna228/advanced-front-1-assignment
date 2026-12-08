import type { TemporalStatus } from '../model/types'

/** Подписи и оформление статусов в одном месте: UI не дублирует эти соответствия. */
export const STATUS_META: Record<TemporalStatus, { label: string; short: string; description: string; tone: 'good' | 'warn' | 'bad' | 'info'; color: string }> = {
  current: {
    label: 'Актуален',
    short: 'Актуальные',
    description: 'Проверки метаданных пройдены — источник допускается в контекст.',
    tone: 'good',
    color: '#1f9d74',
  },
  uncertain: {
    label: 'Требует проверки',
    short: 'Требуют проверки',
    description: 'Нет свежей проверки — источник допускается с предупреждением.',
    tone: 'warn',
    color: '#d99a1e',
  },
  outdated: {
    label: 'Устарел',
    short: 'Устаревшие',
    description: 'Интервал закончился, есть новая версия или источник отозван — исключается.',
    tone: 'bad',
    color: '#d64545',
  },
  not_yet_valid: {
    label: 'Ещё не действует',
    short: 'Ещё не действуют',
    description: 'На дату оценки источник не опубликован или не вступил в силу — исключается.',
    tone: 'info',
    color: '#5b6b9a',
  },
}

export const STATUS_ORDER: TemporalStatus[] = ['current', 'uncertain', 'outdated', 'not_yet_valid']
