import { useEffect } from 'react'
import { restoreSession } from '@/entities/session'
import { useAppDispatch } from '@/shared/model'

/** При старте проверяем сохранённый токен на сервере (GET /users/me). */
export function SessionBootstrap() {
  const dispatch = useAppDispatch()
  useEffect(() => {
    dispatch(restoreSession())
  }, [dispatch])
  return null
}
