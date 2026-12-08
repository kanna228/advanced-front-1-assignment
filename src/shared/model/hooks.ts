import { useDispatch, useSelector } from 'react-redux'
import type { TypedStartListening } from '@reduxjs/toolkit'
// Только типы: импорт стирается при компиляции, поэтому shared не зависит от app во время выполнения.
import type { AppDispatch, RootState } from '@/app/store/store'

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
export type { AppDispatch, RootState }
/** Тип функции регистрации слушателей: фичи регистрируют реакции на события, не зная о сторе. */
export type AppStartListening = TypedStartListening<RootState, AppDispatch>
