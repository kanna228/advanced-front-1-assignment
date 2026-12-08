import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, TextField } from '@/shared/ui'

export interface LoginFormProps {
  loading: boolean
  error: string | null
  onSubmit: (values: { email: string; password: string }) => void
}

/** Presenter: только разметка и локальная валидация полей, без знания о Redux и API. */
export function LoginForm({ loading, error, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState(false)
  const emailError = touched && !/^\S+@\S+\.\S+$/.test(email) ? 'Введите корректный email' : undefined
  const passwordError = touched && password.length < 6 ? 'Минимум 6 символов' : undefined

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (/^\S+@\S+\.\S+$/.test(email) && password.length >= 6) onSubmit({ email, password })
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <TextField label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} error={emailError} />
      <TextField
        label="Пароль"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={passwordError}
      />
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" loading={loading} className="btn--block">
        Войти
      </Button>
    </form>
  )
}
