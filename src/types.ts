export type Unit = 'kg' | 'lb'
export type Rounding = 0 | 0.5 | 1 | 2.5 | 5

export interface Lift {
  id: string
  name: string
}

export interface PR {
  id: string
  liftId: string
  weight: number // in `unit`
  unit: Unit // unit the weight was entered in; display converts
  reps: number
  date: string // ISO date
  note?: string
}

export interface CalcRow {
  percentage: number
  calculated: number
  override?: number
}

export interface Profile {
  name: string
  avatar?: string
  heroLift?: string // lift id tracked on the dashboard card; undefined = heaviest
  unit: Unit
  rounding: Rounding
  barWeight: number
}
