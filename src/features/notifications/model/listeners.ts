import { isRejectedWithValue } from '@reduxjs/toolkit'
import { getErrorMessage } from '@/shared/api'
import { authExpired, sourceChanged, verificationCompleted } from '@/shared/model'
import type { AppStartListening } from '@/shared/model'
import { plural } from '@/shared/lib'
import { notificationsApi } from '../api/notificationsApi'
import type { NewNotification } from '../api/notificationsApi'
import { toastShown } from './toastSlice'

const CHANGE_TEXT = { created: 'добавлен в базу знаний', updated: 'обновлён', deleted: 'удалён из базы знаний', reverified: 'подтверждён как актуальный' } as const

/** Сообщение для события проверки — чистая функция, её легко протестировать. */
export function describeVerification(e: ReturnType<typeof verificationCompleted>['payload']): NewNotification {
  if (e.excluded > 0) {
    return {
      kind: 'verification',
      severity: 'warning',
      title: `Из контекста исключено ${e.excluded} ${plural(e.excluded, ['источник', 'источника', 'источников'])}`,
      message: `Вопрос «${e.question}»: в контекст допущено ${e.admitted + e.uncertain}, из них ${e.uncertain} с предупреждением.`,
      link: `/verification/runs/${e.runId}`,
    }
  }
  return {
    kind: 'verification',
    severity: e.uncertain ? 'info' : 'success',
    title: e.uncertain ? 'Контекст допущен с предупреждением' : 'Контекст актуален',
    message: `Вопрос «${e.question}»: ${e.admitted + e.uncertain} источников прошли проверку${e.uncertain ? `, ${e.uncertain} требуют подтверждения` : ''}.`,
    link: `/verification/runs/${e.runId}`,
  }
}

/** Создаёт уведомление и сразу убирает запись мутации из стора (вызов вне хука сам её не удалит). */
async function createNotification(dispatch: AppDispatchLike, notification: NewNotification) {
  const request = dispatch(notificationsApi.endpoints.createNotification.initiate(notification))
  try {
    await request
  } finally {
    request.reset()
  }
}
type AppDispatchLike = Parameters<Parameters<AppStartListening>[0]['effect']>[1]['dispatch']

/**
 * Подписки фичи уведомлений на доменные события. Фичи-источники событий (verification, sources)
 * не знают о существовании уведомлений: связь задаётся только контрактом shared/model/events.
 */
export function registerNotificationListeners(startListening: AppStartListening) {
  startListening({
    actionCreator: verificationCompleted,
    effect: async (action, api) => {
      const notification = describeVerification(action.payload)
      api.dispatch(toastShown({ tone: notification.severity === 'warning' ? 'warning' : 'success', title: notification.title, link: notification.link ?? undefined }))
      await createNotification(api.dispatch, notification)
    },
  })

  startListening({
    actionCreator: sourceChanged,
    effect: async ({ payload }, api) => {
      const message = `«${payload.title}» ${CHANGE_TEXT[payload.change]}.`
      api.dispatch(toastShown({ tone: 'success', title: 'База знаний изменена', message }))
      await createNotification(api.dispatch, {
        kind: 'source',
        severity: 'info',
        title: 'Изменение базы знаний',
        message,
        link: payload.change === 'deleted' ? null : `/sources/${payload.sourceId}`,
      })
    },
  })

  // Глобальная обработка ошибок изменений: любая неудачная мутация показывает понятное сообщение
  startListening({
    predicate: (action) => isRejectedWithValue(action) && (action.meta as { arg?: { type?: string } }).arg?.type === 'mutation',
    effect: (action, api) => {
      api.dispatch(toastShown({ tone: 'error', title: 'Операция не выполнена', message: getErrorMessage(action.payload) }))
    },
  })

  startListening({
    actionCreator: authExpired,
    effect: (_action, api) => {
      api.dispatch(toastShown({ tone: 'warning', title: 'Сессия истекла', message: 'Войдите снова, чтобы продолжить.' }))
    },
  })
}
