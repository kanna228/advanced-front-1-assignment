import { useEffect } from 'react'
import { selectTheme } from '@/entities/settings'
import { useAppSelector } from '@/shared/model'

/** Применяет тему из глобальных настроек к <html data-theme>. */
export function ThemeSync() {
  const theme = useAppSelector(selectTheme)
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    const apply = () => {
      document.documentElement.dataset.theme = theme === 'system' ? (media?.matches ? 'dark' : 'light') : theme
    }
    apply()
    media?.addEventListener?.('change', apply)
    return () => media?.removeEventListener?.('change', apply)
  }, [theme])
  return null
}
