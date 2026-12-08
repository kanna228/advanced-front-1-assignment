import { useState } from 'react'
import type { FormEvent } from 'react'
import { SOURCE_CATEGORIES } from '@/entities/source'
import { Button, SelectField, TextAreaField, TextField } from '@/shared/ui'
import { validateSourceForm } from '../lib/sourceForm'
import type { SourceFormErrors, SourceFormValues } from '../lib/sourceForm'

interface Props {
  initial: SourceFormValues
  submitLabel: string
  loading: boolean
  serverErrors: Record<string, string>
  serverMessage: string | null
  onSubmit: (values: SourceFormValues) => void
  onCancel: () => void
}

/** Presenter формы источника. Валидация — чистая функция validateSourceForm. */
export function SourceForm({ initial, submitLabel, loading, serverErrors, serverMessage, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<SourceFormErrors>({})
  const set = (field: keyof SourceFormValues) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }
  const err = (field: keyof SourceFormValues) => errors[field] ?? serverErrors[field]

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const found = validateSourceForm(values)
    setErrors(found)
    if (!Object.keys(found).length) onSubmit(values)
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <fieldset className="form__section">
        <legend>Описание</legend>
        <TextField label="Название" value={values.title} onChange={set('title')} error={err('title')} />
        <TextAreaField label="Краткое содержание" rows={3} value={values.description} onChange={set('description')} error={err('description')} />
        <div className="form__row">
          <SelectField label="Категория" value={values.category} onChange={set('category')}>
            {SOURCE_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
          <TextField label="Теги" hint="через запятую" value={values.tags} onChange={set('tags')} />
        </div>
        <div className="form__row">
          <TextField label="Ссылка" value={values.sourceUrl} onChange={set('sourceUrl')} error={err('sourceUrl')} />
          <TextField label="Издатель" value={values.publisher} onChange={set('publisher')} error={err('publisher')} />
        </div>
        <div className="form__row">
          <TextField label="Версия" value={values.version} onChange={set('version')} />
          <TextField label="Группа версий" hint="одинаковая у всех версий документа" value={values.sourceGroup} onChange={set('sourceGroup')} />
        </div>
      </fieldset>
      <fieldset className="form__section">
        <legend>Временные метаданные</legend>
        <div className="form__row form__row--3">
          <TextField label="Дата публикации" type="date" value={values.publishedAt} onChange={set('publishedAt')} error={err('publishedAt')} />
          <TextField label="Действует с" type="date" hint="по умолчанию — дата публикации" value={values.validFrom} onChange={set('validFrom')} error={err('validFrom')} />
          <TextField label="Действует до (не включительно)" type="date" value={values.validUntil} onChange={set('validUntil')} error={err('validUntil')} />
        </div>
        <div className="form__row form__row--3">
          <TextField label="Последняя проверка" type="date" value={values.verifiedAt} onChange={set('verifiedAt')} error={err('verifiedAt')} />
          <TextField label="Заменён новой версией" type="date" value={values.supersededAt} onChange={set('supersededAt')} error={err('supersededAt')} />
          <TextField label="Отозван" type="date" value={values.retractedAt} onChange={set('retractedAt')} error={err('retractedAt')} />
        </div>
        <TextField
          label="Срок годности проверки, дней"
          type="number"
          min={1}
          max={3650}
          hint="пусто — политика по умолчанию из настроек"
          value={values.reviewAfterDays}
          onChange={set('reviewAfterDays')}
          error={err('reviewAfterDays')}
        />
      </fieldset>
      {serverMessage && (
        <p className="form__error" role="alert">
          {serverMessage}
        </p>
      )}
      <div className="form__actions">
        <Button variant="ghost" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
