import { baseApi } from '@/shared/api'
import { sourceChanged } from '@/shared/model'
import { sourceApi } from '@/entities/source'
import type { Source, SourceInput } from '@/entities/source'

/**
 * Изменение базы знаний. Эндпоинты добавляются в общий baseApi, поэтому инвалидация тега Source
 * автоматически обновляет каталог, дашборд и проверку контекста — без прямых связей между фичами.
 */
export const sourceMutationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createSource: build.mutation<Source, SourceInput>({
      query: (body) => ({ url: '/sources', method: 'POST', body }),
      invalidatesTags: [{ type: 'Source', id: 'LIST' }],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(sourceChanged({ sourceId: data.id, title: data.title, change: 'created' }))
        } catch {
          // ошибку показывает компонент (серверная валидация) и глобальный обработчик мутаций
        }
      },
    }),
    updateSource: build.mutation<Source, { id: string; patch: Partial<SourceInput>; change?: 'updated' | 'reverified' }>({
      query: ({ id, patch }) => ({ url: `/sources/${id}`, method: 'PATCH', body: patch }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Source', id }],
      /**
       * Оптимистичное обновление: список меняется сразу, статус пересчитывается мгновенно.
       * При ошибке патч откатывается — состояние остаётся согласованным с сервером.
       */
      async onQueryStarted({ id, patch, change = 'updated' }, { dispatch, queryFulfilled }) {
        const listPatch = dispatch(
          sourceApi.util.updateQueryData('getSources', undefined, (draft) => {
            const item = draft.items.find((s) => s.id === id)
            if (item) Object.assign(item, patch)
          }),
        )
        const itemPatch = dispatch(sourceApi.util.updateQueryData('getSource', id, (draft) => void Object.assign(draft, patch)))
        try {
          const { data } = await queryFulfilled
          dispatch(sourceChanged({ sourceId: id, title: data.title, change }))
        } catch {
          listPatch.undo()
          itemPatch.undo()
        }
      },
    }),
    deleteSource: build.mutation<void, { id: string; title: string }>({
      query: ({ id }) => ({ url: `/sources/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Source', id: 'LIST' }],
      async onQueryStarted({ id, title }, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled
          dispatch(sourceChanged({ sourceId: id, title, change: 'deleted' }))
        } catch {
          // событие публикуется только при успехе; ошибку показывает глобальный обработчик мутаций
        }
      },
    }),
  }),
})

export const { useCreateSourceMutation, useUpdateSourceMutation, useDeleteSourceMutation } = sourceMutationsApi
