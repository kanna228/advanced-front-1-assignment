import { selectAsOf, selectPolicy, selectStrictMode, selectTopK } from '@/entities/settings'
import { useDocumentTitle } from '@/shared/lib'
import { useAppDispatch, useAppSelector } from '@/shared/model'
import { Card, ErrorState, PageHeader } from '@/shared/ui'
import { draftChanged, runVerification, selectIsRunning, selectVerification } from '../model/verificationSlice'
import { PipelineSteps } from './PipelineSteps'
import { QueryForm } from './QueryForm'
import { RunHistory } from './RunHistory'
import { RunResult } from './RunResult'

/** Container: собирает параметры из глобальных настроек и запускает асинхронный конвейер. */
export function VerificationPage() {
  useDocumentTitle('Проверка контекста')
  const dispatch = useAppDispatch()
  const { draft, phase, error, failedAt, lastRun } = useAppSelector(selectVerification)
  const running = useAppSelector(selectIsRunning)
  const asOf = useAppSelector(selectAsOf)
  const topK = useAppSelector(selectTopK)
  const strictMode = useAppSelector(selectStrictMode)
  const policy = useAppSelector(selectPolicy)

  const run = () => dispatch(runVerification({ question: draft.question.trim(), category: draft.category, asOf, topK, strictMode, policy }))

  return (
    <>
      <PageHeader
        title="Проверка RAG-контекста"
        description="Лёгкий слой между поиском и генерацией ответа: устаревшие источники отсекаются до того, как попадут в промпт"
      />
      <div className="grid grid--main-side">
        <Card title="Вопрос">
          <QueryForm
            question={draft.question}
            category={draft.category}
            asOf={asOf}
            topK={topK}
            strictMode={strictMode}
            running={running}
            onChange={(patch) => dispatch(draftChanged(patch))}
            onSubmit={run}
          />
          {phase !== 'idle' && <PipelineSteps phase={phase} failedAt={failedAt ?? undefined} />}
        </Card>
        <RunHistory activeId={lastRun?.id} />
      </div>
      {phase === 'failed' && error && <ErrorState message={error} onRetry={run} />}
      {lastRun && phase !== 'failed' && <RunResult run={lastRun} />}
    </>
  )
}
