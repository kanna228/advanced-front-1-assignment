import { useNavigate, useParams } from 'react-router-dom'
import { useGetSourceQuery } from '@/entities/source'
import { selectAsOf } from '@/entities/settings'
import { getErrorMessage, getFieldErrors } from '@/shared/api'
import { useDocumentTitle } from '@/shared/lib'
import { useAppSelector } from '@/shared/model'
import { Card, PageHeader, QueryState } from '@/shared/ui'
import { useCreateSourceMutation, useUpdateSourceMutation } from '../api/sourceMutations'
import { emptySourceForm, toFormValues, toSourceInput } from '../lib/sourceForm'
import type { SourceFormValues } from '../lib/sourceForm'
import { SourceForm } from './SourceForm'

/** Container для создания и редактирования: решает, какой запрос вызвать, и куда перейти после успеха. */
export function SourceEditorPage() {
  const { sourceId } = useParams()
  return sourceId ? <EditSource id={sourceId} /> : <CreateSource />
}

function CreateSource() {
  useDocumentTitle('Новый источник')
  const navigate = useNavigate()
  const asOf = useAppSelector(selectAsOf)
  const [createSource, { isLoading, error }] = useCreateSourceMutation()
  const submit = async (values: SourceFormValues) => {
    const created = await createSource(toSourceInput(values)).unwrap().catch(() => null)
    if (created) navigate(`/sources/${created.id}`)
  }
  return (
    <>
      <PageHeader title="Новый источник" description="Метаданные определяют, на какие даты источник допускается в контекст модели" />
      <Card title="Карточка источника">
        <SourceForm
          initial={emptySourceForm(asOf)}
          submitLabel="Создать"
          loading={isLoading}
          serverErrors={getFieldErrors(error)}
          serverMessage={error ? getErrorMessage(error) : null}
          onSubmit={submit}
          onCancel={() => navigate('/sources')}
        />
      </Card>
    </>
  )
}

function EditSource({ id }: { id: string }) {
  useDocumentTitle('Редактирование источника')
  const navigate = useNavigate()
  const query = useGetSourceQuery(id)
  const [updateSource, { isLoading, error }] = useUpdateSourceMutation()
  const submit = async (values: SourceFormValues) => {
    const ok = await updateSource({ id, patch: toSourceInput(values) })
      .unwrap()
      .catch(() => null)
    if (ok) navigate(`/sources/${id}`)
  }
  return (
    <QueryState query={query}>
      {(source) => (
        <>
          <PageHeader title="Редактирование источника" description={source.title} />
          <Card title="Карточка источника">
            <SourceForm
              key={source.id}
              initial={toFormValues(source)}
              submitLabel="Сохранить"
              loading={isLoading}
              serverErrors={getFieldErrors(error)}
              serverMessage={error ? getErrorMessage(error) : null}
              onSubmit={submit}
              onCancel={() => navigate(`/sources/${id}`)}
            />
          </Card>
        </>
      )}
    </QueryState>
  )
}
