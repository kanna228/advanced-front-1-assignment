import type { SourceInput } from '@/entities/source'

type Issue = { field: string; message: string }
const isDate = (v: unknown) => typeof v === 'string' && !Number.isNaN(Date.parse(v))
const dateFields = ['publishedAt', 'validFrom', 'validUntil', 'verifiedAt', 'supersededAt', 'retractedAt'] as const

/** Серверная валидация: сервер не доверяет клиентской проверке формы. */
export function validateSourcePayload(body: Partial<SourceInput>, partial: boolean): Issue[] {
  const issues: Issue[] = []
  const required: (keyof SourceInput)[] = ['title', 'description', 'category', 'sourceUrl', 'publisher', 'publishedAt']
  if (!partial) {
    for (const field of required) if (!body[field]) issues.push({ field, message: 'Обязательное поле' })
  }
  if (body.title !== undefined && (body.title.trim().length < 5 || body.title.length > 200)) issues.push({ field: 'title', message: 'От 5 до 200 символов' })
  if (body.sourceUrl !== undefined && !/^https?:\/\/\S+$/.test(body.sourceUrl)) issues.push({ field: 'sourceUrl', message: 'Нужен адрес http(s)://' })
  for (const field of dateFields) {
    const value = body[field]
    if (value !== undefined && value !== null && !isDate(value)) issues.push({ field, message: 'Некорректная дата' })
  }
  if (body.validFrom && body.validUntil && Date.parse(body.validUntil) <= Date.parse(body.validFrom)) {
    issues.push({ field: 'validUntil', message: 'Окончание действия должно быть позже начала' })
  }
  // Проверку актуальности нельзя записать в будущее (небольшой запас — на разницу часовых поясов)
  if (body.verifiedAt && isDate(body.verifiedAt) && Date.parse(body.verifiedAt) > Date.now() + 86_400_000) {
    issues.push({ field: 'verifiedAt', message: 'Дата проверки не может быть в будущем' })
  }
  if (body.reviewAfterDays !== undefined && body.reviewAfterDays !== null && (!Number.isInteger(body.reviewAfterDays) || body.reviewAfterDays < 1 || body.reviewAfterDays > 3650)) {
    issues.push({ field: 'reviewAfterDays', message: 'Целое число от 1 до 3650' })
  }
  return issues
}
