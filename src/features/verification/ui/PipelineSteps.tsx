import type { PipelinePhase } from '../model/verificationSlice'

const STEPS: { phase: PipelinePhase; label: string; hint: string }[] = [
  { phase: 'retrieving', label: 'Извлечение', hint: 'поиск находит кандидатов по тексту вопроса' },
  { phase: 'verifying', label: 'Временная верификация', hint: 'правила metadata-rules-v1 на дату вопроса' },
  { phase: 'saving', label: 'Снимок проверки', hint: 'результат сохраняется для аудита' },
]
const ORDER: PipelinePhase[] = ['idle', 'retrieving', 'verifying', 'saving', 'done']

export function PipelineSteps({ phase, failedAt }: { phase: PipelinePhase; failedAt?: PipelinePhase }) {
  const current = phase === 'failed' ? ORDER.indexOf(failedAt ?? 'retrieving') : ORDER.indexOf(phase)
  return (
    <ol className="pipeline" aria-label="Этапы проверки">
      {STEPS.map((step) => {
        const index = ORDER.indexOf(step.phase)
        const state = phase === 'failed' && index === current ? 'failed' : index < current || phase === 'done' ? 'done' : index === current ? 'active' : 'pending'
        return (
          <li key={step.phase} className={`pipeline__step pipeline__step--${state}`} aria-current={state === 'active' ? 'step' : undefined}>
            <span className="pipeline__icon" aria-hidden>
              {state === 'done' ? '✓' : state === 'failed' ? '!' : index}
            </span>
            <span>
              <b>{step.label}</b>
              <small>{step.hint}</small>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
