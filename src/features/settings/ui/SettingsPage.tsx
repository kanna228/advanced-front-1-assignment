import { useState } from 'react'
import {
  asOfChanged,
  asOfResetToToday,
  networkChanged,
  reviewPolicyChanged,
  selectSettings,
  settingsReset,
  strictModeChanged,
  themeChanged,
  topKChanged,
} from '@/entities/settings'
import type { Theme } from '@/entities/settings'
import { env } from '@/shared/config'
import { useDocumentTitle } from '@/shared/lib'
import { useAppDispatch, useAppSelector } from '@/shared/model'
import { Button, Card, ConfirmDialog, PageHeader, TextField, Toggle } from '@/shared/ui'
import { useResetDemoDataMutation } from '../api/demoApi'
import { NumberSettingField } from './NumberSettingField'

const THEMES: { value: Theme; label: string }[] = [
  { value: 'system', label: 'Как в системе' },
  { value: 'light', label: 'Светлая' },
  { value: 'dark', label: 'Тёмная' },
]

export function SettingsPage() {
  useDocumentTitle('Настройки')
  const settings = useAppSelector(selectSettings)
  const dispatch = useAppDispatch()
  const [resetDemo, resetState] = useResetDemoDataMutation()
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <>
      <PageHeader
        title="Настройки"
        description="Глобальное состояние приложения (Redux Toolkit): изменения сразу применяются во всех модулях и сохраняются в браузере"
        actions={
          <Button variant="ghost" onClick={() => dispatch(settingsReset())}>
            Сбросить настройки
          </Button>
        }
      />
      <div className="grid grid--2">
        <Card title="Временная верификация" subtitle="Параметры метода metadata-rules-v1">
          <div className="form">
            <div className="form__row form__row--end">
              <TextField
                label="Дата оценки (valid time)"
                type="date"
                value={settings.asOf}
                hint="на какую дату задаётся вопрос к базе знаний"
                onChange={(e) => e.target.value && dispatch(asOfChanged(e.target.value))}
              />
              <Button variant="secondary" onClick={() => dispatch(asOfResetToToday())}>
                Сегодня
              </Button>
            </div>
            <NumberSettingField
              label="Срок годности проверки по умолчанию, дней"
              min={7}
              max={3650}
              value={settings.defaultReviewAfterDays}
              hint="для источников, у которых не задан собственный срок проверки"
              onCommit={(value) => dispatch(reviewPolicyChanged(value))}
            />
            <NumberSettingField
              label="Кандидатов на вопрос (top-k)"
              min={1}
              max={20}
              value={settings.topK}
              onCommit={(value) => dispatch(topKChanged(value))}
            />
            <Toggle
              label="Строгий режим"
              hint="исключать из контекста и источники со статусом «требует проверки»"
              checked={settings.strictMode}
              onChange={(v) => dispatch(strictModeChanged(v))}
            />
          </div>
        </Card>
        <div className="stack">
          <Card title="Оформление">
            <div className="segmented" role="radiogroup" aria-label="Тема">
              {THEMES.map((t) => (
                <button key={t.value} type="button" role="radio" aria-checked={settings.theme === t.value} className={settings.theme === t.value ? 'is-active' : ''} onClick={() => dispatch(themeChanged(t.value))}>
                  {t.label}
                </button>
              ))}
            </div>
          </Card>
          {env.useMocks && (
            <Card title="Имитация сети" subtitle="Для демонстрации состояний загрузки и ошибки во встроенном mock API">
              <div className="form">
                <label className="range">
                  <span>
                    Задержка ответа: <b>{settings.network.latencyMs} мс</b>
                  </span>
                  <input type="range" min={0} max={3000} step={50} value={settings.network.latencyMs} onChange={(e) => dispatch(networkChanged({ latencyMs: Number(e.target.value) }))} />
                </label>
                <label className="range">
                  <span>
                    Доля сбоев (HTTP 503): <b>{settings.network.failureRate}%</b>
                  </span>
                  <input type="range" min={0} max={100} step={5} value={settings.network.failureRate} onChange={(e) => dispatch(networkChanged({ failureRate: Number(e.target.value) }))} />
                </label>
                <p className="muted small">Вход в систему и уведомления не сбоят, чтобы демонстрация не прерывалась.</p>
              </div>
            </Card>
          )}
          {env.useMocks && (
            <Card title="Демо-данные">
              <p className="muted">Вернуть исходную базу знаний: удалить созданные источники, историю проверок и уведомления.</p>
              <Button variant="danger" loading={resetState.isLoading} onClick={() => setConfirmOpen(true)}>
                Сбросить демо-данные
              </Button>
              {resetState.isSuccess && <p className="form__success">Демо-данные восстановлены</p>}
            </Card>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title="Сбросить демо-данные?"
        danger
        confirmLabel="Сбросить"
        loading={resetState.isLoading}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          await resetDemo()
          setConfirmOpen(false)
        }}
      >
        Будут удалены все изменения mock API в этом браузере. Настройки и вход сохранятся.
      </ConfirmDialog>
    </>
  )
}
