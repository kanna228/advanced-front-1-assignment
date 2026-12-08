import { Spinner } from '@/shared/ui'

/** Показывается, пока загружается код первого открытого раздела. */
export function AppLoading() {
  return <Spinner label="Загружаем раздел…" />
}
