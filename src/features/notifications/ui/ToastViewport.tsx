import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/shared/model'
import { selectToasts, toastDismissed } from '../model/toastSlice'
import type { Toast } from '../model/toastSlice'

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch()
  useEffect(() => {
    const id = setTimeout(() => dispatch(toastDismissed(toast.id)), toast.tone === 'error' ? 8000 : 5000)
    return () => clearTimeout(id)
  }, [dispatch, toast.id, toast.tone])
  return (
    <div className={`toast toast--${toast.tone}`} role={toast.tone === 'error' ? 'alert' : 'status'}>
      <div>
        <strong>{toast.title}</strong>
        {toast.message && <span>{toast.message}</span>}
        {toast.link && (
          <Link to={toast.link} onClick={() => dispatch(toastDismissed(toast.id))}>
            Подробнее →
          </Link>
        )}
      </div>
      <button type="button" className="icon-btn" aria-label="Закрыть" onClick={() => dispatch(toastDismissed(toast.id))}>
        ✕
      </button>
    </div>
  )
}

export function ToastViewport() {
  const toasts = useAppSelector(selectToasts)
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  )
}
