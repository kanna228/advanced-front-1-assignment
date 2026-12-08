import { useState } from 'react'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router-dom'
import type { AppStore } from './store/store'
import { createAppRouter } from './router/router'
import { SessionBootstrap } from './providers/SessionBootstrap'
import { ThemeSync } from './providers/ThemeSync'

/** Корневой компонент: провайдер стора, синхронизация темы, восстановление сессии и роутер. */
export function App({ store }: { store: AppStore }) {
  const [router] = useState(createAppRouter)
  return (
    <Provider store={store}>
      <ThemeSync />
      <SessionBootstrap />
      <RouterProvider router={router} />
    </Provider>
  )
}
