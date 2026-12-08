import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '@/app/App'
import { createAppStore } from '@/app/store/store'
import { mockControl } from '@/mocks/node'

// Первая ленивая загрузка фичи в jsdom заметно медленнее, чем в браузере
const slow = { timeout: 10_000 }

function renderApp(path = '/') {
  window.history.pushState({}, '', path)
  const store = createAppStore()
  render(<App store={store} />)
  return store
}

describe('приложение целиком (роутер + фичи + mock API)', () => {
  it('гость перенаправляется на вход, демо-вход открывает дашборд', async () => {
    renderApp('/')
    const user = userEvent.setup()
    expect(await screen.findByRole('heading', { name: 'Вход в систему' }, slow)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Исследователь/ }))
    expect(await screen.findByRole('heading', { name: /Здравствуйте, Исследователь/ }, slow)).toBeInTheDocument()
    expect(await screen.findByText('Источников в базе', {}, slow)).toBeInTheDocument()
  })

  it('форма входа валидирует поля до отправки', async () => {
    renderApp('/login')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Войти' }))
    expect(screen.getByText('Введите корректный email')).toBeInTheDocument()
    expect(screen.getByText('Минимум 6 символов')).toBeInTheDocument()
  })

  it('показывает ошибку загрузки и восстанавливается по кнопке «Повторить»', async () => {
    renderApp('/login')
    const user = userEvent.setup()
    mockControl.set({ latencyMs: 0, failureRate: 100 }) // вход не сбоит, данные — сбоят
    await user.click(await screen.findByRole('button', { name: /Администратор/ }, slow))
    const [alert] = await screen.findAllByRole('alert', {}, slow)
    expect(within(alert).getByText(/временно недоступен/)).toBeInTheDocument()

    mockControl.set({ latencyMs: 0, failureRate: 0 })
    await user.click(within(alert).getByRole('button', { name: 'Повторить' }))
    expect(await screen.findByText('Источников в базе', {}, slow)).toBeInTheDocument()

    // Каталог открывается мгновенно из общего кэша RTK Query; администратору доступно добавление
    await user.click(screen.getByRole('link', { name: /База знаний/ }))
    expect(await screen.findByRole('link', { name: /Руководство по настройке извлечения в RAG, версия 2/ }, slow)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '+ Добавить источник' })).toBeInTheDocument()
  })
})
