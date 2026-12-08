import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { SOURCE_CATEGORIES } from '@/entities/source'
import { formatDate } from '@/shared/lib'
import { Button, SelectField, TextAreaField } from '@/shared/ui'
import { EXAMPLE_QUESTIONS } from '../lib/examples'


interface Props {
  question: string
  category: string
  asOf: string
  topK: number
  strictMode: boolean
  running: boolean
  onChange: (patch: { question?: string; category?: string }) => void
  onSubmit: () => void
}

export function QueryForm({ question, category, asOf, topK, strictMode, running, onChange, onSubmit }: Props) {
  const tooShort = question.trim().length < 3
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!tooShort) onSubmit()
  }
  return (
    <form className="form" onSubmit={submit}>
      <TextAreaField
        label="Вопрос пользователя к RAG-системе"
        rows={3}
        placeholder="Например: какой срок хранения журналов обращений?"
        value={question}
        onChange={(e) => onChange({ question: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !tooShort) onSubmit()
        }}
      />
      <div className="chips" aria-label="Примеры вопросов">
        {EXAMPLE_QUESTIONS.map((q) => (
          <button key={q} type="button" className="chip chip--example" onClick={() => onChange({ question: q })}>
            {q}
          </button>
        ))}
      </div>
      <div className="form__row form__row--end">
        <SelectField label="Ограничить категорией" value={category} onChange={(e) => onChange({ category: e.target.value })}>
          <option value="">Все категории</option>
          {SOURCE_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </SelectField>
        <Button type="submit" loading={running} disabled={tooShort}>
          Проверить контекст
        </Button>
      </div>
      <p className="muted small">
        Дата вопроса: <b>{formatDate(asOf)}</b> · top-k: <b>{topK}</b> · режим: <b>{strictMode ? 'строгий' : 'стандартный'}</b> ·{' '}
        <Link to="/settings">изменить</Link>
      </p>
    </form>
  )
}
