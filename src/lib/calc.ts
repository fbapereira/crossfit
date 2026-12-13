import type { CalcRow } from '../types'

export const calcWeight = (oneRM: number, pct: number, step: number) => {
  const raw = (oneRM * pct) / 100
  return step > 0 ? Math.round(raw / step) * step : raw
}
export const estimate1RM = (w: number, reps: number) => (reps <= 1 ? w : w * (1 + reps / 30))
export const displayValue = (row: CalcRow) => row.override ?? row.calculated
