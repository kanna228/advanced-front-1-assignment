import { createBrowserRouter } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import type { ComponentType } from 'react'
import { LoginPage, ProfilePage, RequireAdmin, RequireAuth } from '@/features/auth'
import { NotificationsPage } from '@/features/notifications'
import { SettingsPage } from '@/features/settings'
import { RunDetailsPage, VerificationPage } from '@/features/verification'
import { AppShell } from '@/widgets/app-shell'
import { AppLoading } from '../pages/AppLoading'
import { NotFoundPage } from '../pages/NotFoundPage'
import { RouteErrorPage } from '../pages/RouteErrorPage'

/**
 * Разделение кода: фичи, которые и так нужны оболочке (вход, уведомления, настройки, проверка),
 * входят в основной бандл; тяжёлые фичи — дашборд с библиотекой графиков и база знаний —
 * загружаются лениво при первом переходе.
 */
const dashboard = () => import('@/features/dashboard')
const sources = () => import('@/features/sources')

export const routes: RouteObject[] = [
  { path: '/login', element: <LoginPage />, HydrateFallback: AppLoading },
  {
    path: '/',
    HydrateFallback: AppLoading,
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      {
        // Граница ошибок внутри каркаса: при сбое раздела меню и шапка остаются рабочими
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, lazy: async () => ({ Component: (await dashboard()).DashboardPage }) },
          { path: 'verification', element: <VerificationPage /> },
          { path: 'verification/runs/:runId', element: <RunDetailsPage /> },
          { path: 'sources', lazy: async () => ({ Component: (await sources()).SourcesPage }) },
          { path: 'sources/new', lazy: async () => ({ element: withAdmin((await sources()).SourceEditorPage) }) },
          { path: 'sources/:sourceId', lazy: async () => ({ Component: (await sources()).SourceDetailsPage }) },
          { path: 'sources/:sourceId/edit', lazy: async () => ({ element: withAdmin((await sources()).SourceEditorPage) }) },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]

function withAdmin(Page: ComponentType) {
  return (
    <RequireAdmin>
      <Page />
    </RequireAdmin>
  )
}

export const createAppRouter = () => createBrowserRouter(routes)
