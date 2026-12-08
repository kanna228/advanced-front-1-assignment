import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { TextField } from '@/shared/ui'

interface Props {
  label: string
  value: number
  min: number
  max: number
  hint?: string
  onCommit: (value: number) => void
}

/**
 * Числовая настройка, которая применяется после завершения ввода (потеря фокуса или Enter).
 * Если ограничивать значение на каждое нажатие, то при наборе «30» после «3» сразу получится минимум.
 */
export function NumberSettingField({ label, value, min, max, hint, onCommit }: Props) {
  const [draft, setDraft] = useState<string | null>(null)

  const commit = () => {
    if (draft === null) return
    const n = Number(draft)
    if (draft.trim() !== '' && Number.isFinite(n)) onCommit(n)
    setDraft(null)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commit()
    if (e.key === 'Escape') setDraft(null)
  }

  return (
    <TextField
      label={label}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      hint={hint ? `${hint}; от ${min} до ${max}` : `от ${min} до ${max}`}
      value={draft ?? String(value)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={onKeyDown}
    />
  )
}
