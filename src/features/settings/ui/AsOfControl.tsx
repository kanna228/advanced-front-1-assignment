import { asOfChanged, asOfResetToToday, selectAsOf } from '@/entities/settings'
import { addDays, todayIso } from '@/shared/lib'
import { useAppDispatch, useAppSelector } from '@/shared/model'

/**
 * «Машина времени» в шапке: меняет глобальную дату оценки.
 * Все фичи читают её из стора, поэтому каталог, дашборд и проверка пересчитываются сразу, без запросов.
 */
export function AsOfControl() {
  const asOf = useAppSelector(selectAsOf)
  const dispatch = useAppDispatch()
  const isToday = asOf === todayIso()
  return (
    <div className={`asof ${isToday ? '' : 'asof--shifted'}`}>
      <label htmlFor="asof-input" className="asof__label">
        Дата оценки
      </label>
      <button type="button" className="icon-btn icon-btn--sm" aria-label="На 30 дней раньше" title="−30 дней" onClick={() => dispatch(asOfChanged(addDays(asOf, -30)))}>
        ‹
      </button>
      <input id="asof-input" type="date" className="asof__input" value={asOf} required onChange={(e) => e.target.value && dispatch(asOfChanged(e.target.value))} />
      <button type="button" className="icon-btn icon-btn--sm" aria-label="На 30 дней позже" title="+30 дней" onClick={() => dispatch(asOfChanged(addDays(asOf, 30)))}>
        ›
      </button>
      {!isToday && (
        <button type="button" className="asof__today" onClick={() => dispatch(asOfResetToToday())}>
          сегодня
        </button>
      )}
    </div>
  )
}
