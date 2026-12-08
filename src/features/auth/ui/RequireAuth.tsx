import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { selectIsAdmin, selectSessionStatus } from '@/entities/session'
import { useAppSelector } from '@/shared/model'
import { EmptyState, Spinner } from '@/shared/ui'

/** Защита маршрутов: пока сессия восстанавливается, показываем индикатор, а не форму входа. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const status = useAppSelector(selectSessionStatus)
  const location = useLocation()
  if (status === 'restoring') return <Spinner label="Восстанавливаем сессию…" />
  if (status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <>{children}</>
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const isAdmin = useAppSelector(selectIsAdmin)
  if (!isAdmin) {
    return <EmptyState title="Недостаточно прав">Изменять базу знаний может только администратор каталога.</EmptyState>
  }
  return <>{children}</>
}
