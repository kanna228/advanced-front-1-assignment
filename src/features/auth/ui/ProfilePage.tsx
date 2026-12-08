import { useState } from 'react'
import type { FormEvent } from 'react'
import { logout, selectCurrentUser } from '@/entities/session'
import type { User } from '@/entities/session'
import { SOURCE_CATEGORIES } from '@/entities/source'
import { getErrorMessage, getFieldErrors } from '@/shared/api'
import { useDocumentTitle } from '@/shared/lib'
import { useAppDispatch, useAppSelector } from '@/shared/model'
import { Button, Card, PageHeader, TextField } from '@/shared/ui'
import { useUpdateProfileMutation } from '../api/profileApi'

export function ProfilePage() {
  useDocumentTitle('Профиль')
  const user = useAppSelector(selectCurrentUser)
  if (!user) return null
  // key: при смене пользователя форма монтируется заново с новыми начальными значениями
  return <ProfileForm key={user.id} user={user} />
}

function ProfileForm({ user }: { user: User }) {
  const dispatch = useAppDispatch()
  const [updateProfile, { isLoading, error, isSuccess, reset }] = useUpdateProfileMutation()
  const [name, setName] = useState(user.name)
  const [interests, setInterests] = useState<string[]>(user.interests)
  const fieldErrors = getFieldErrors(error)

  const toggle = (category: string) => {
    reset()
    setInterests((prev) => (prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]))
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    updateProfile({ name: name.trim(), interests })
  }

  return (
    <>
      <PageHeader title="Профиль" description={`${user.email} · ${user.role === 'admin' ? 'администратор каталога' : 'исследователь'}`} />
      <div className="grid grid--2">
        <Card title="Личные данные" subtitle="Интересующие категории задают состав очереди на проверку на дашборде">
          <form className="form" onSubmit={submit}>
            <TextField
              label="Имя"
              value={name}
              onChange={(e) => {
                reset()
                setName(e.target.value)
              }}
              error={fieldErrors.name}
            />
            <fieldset className="chips-field">
              <legend className="field__label">Интересующие категории</legend>
              <div className="chips">
                {SOURCE_CATEGORIES.map((c) => (
                  <button type="button" key={c} className={`chip ${interests.includes(c) ? 'chip--active' : ''}`} aria-pressed={interests.includes(c)} onClick={() => toggle(c)}>
                    {c}
                  </button>
                ))}
              </div>
            </fieldset>
            {error && !Object.keys(fieldErrors).length && <p className="form__error">{getErrorMessage(error)}</p>}
            {isSuccess && <p className="form__success">Профиль сохранён</p>}
            <div className="form__actions">
              <Button type="submit" loading={isLoading}>
                Сохранить
              </Button>
            </div>
          </form>
        </Card>
        <Card title="Сессия">
          <p className="muted">
            Токен хранится локально и отправляется в заголовке <code>Authorization</code>. При выходе кэш данных RTK Query очищается, чтобы следующий
            пользователь не увидел чужие проверки.
          </p>
          <Button variant="danger" onClick={() => dispatch(logout())}>
            Выйти из системы
          </Button>
        </Card>
      </div>
    </>
  )
}
