import type { Unit } from '../types'

const LB_PER_KG = 2.20462262185
export const DEFAULT_BAR: Record<Unit, number> = { kg: 20, lb: 45 }

export const convert = (w: number, from: Unit, to: Unit) =>
  from === to ? w : from === 'kg' ? w * LB_PER_KG : w / LB_PER_KG
export const trim = (n: number) => Math.round(n * 100) / 100
export const fmt = (w: number, unit: Unit) => `${trim(w)} ${unit}`
