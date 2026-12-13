import type { PR, Unit } from '../types'
import { estimate1RM } from './calc'
import { convert, trim } from './units'

export interface Best { liftId: string; weight: number; date: string; est: boolean }
export interface NewPr { pr: PR; weight: number; prev: number; gain: number }

const w = (p: PR, unit: Unit) => trim(convert(p.weight, p.unit, unit))
// Logging order is array order, so ties on date resolve to the later entry.
const chrono = (prs: PR[]) =>
  prs.map((pr, i) => ({ pr, i })).sort((a, b) => a.pr.date.localeCompare(b.pr.date) || a.i - b.i)

export const newestFirst = (prs: PR[]) => chrono(prs).reverse().map((x) => x.pr)
export const lastLifts = (prs: PR[], n = 3) => newestFirst(prs).slice(0, n)

/** Best per lift: heaviest 1-rep PR, else the best Epley estimate (est: true). */
export function bestsByLift(prs: PR[], unit: Unit): Best[] {
  const map = new Map<string, Best>()
  for (const { pr } of chrono(prs)) {
    const est = pr.reps > 1
    const weight = trim(est ? convert(estimate1RM(pr.weight, pr.reps), pr.unit, unit) : w(pr, unit))
    const cur = map.get(pr.liftId)
    // 1-rep results always outrank estimates; otherwise heavier wins (later date wins ties).
    if (!cur || (cur.est && !est) || (cur.est === est && weight >= cur.weight))
      map.set(pr.liftId, { liftId: pr.liftId, weight, date: pr.date, est })
  }
  return [...map.values()]
}

/** 1-rep entries that beat that lift's previous best; a lift's first entry never counts. */
export function newPrs(prs: PR[], unit: Unit, n = 3): NewPr[] {
  const max = new Map<string, number>()
  const found: NewPr[] = []
  for (const { pr } of chrono(prs.filter((p) => p.reps === 1))) {
    const weight = w(pr, unit)
    const prev = max.get(pr.liftId)
    if (prev !== undefined && weight > prev) found.push({ pr, weight, prev, gain: trim(weight - prev) })
    if (prev === undefined || weight > prev) max.set(pr.liftId, weight)
  }
  const order = new Map(newestFirst(prs).map((p, i) => [p.id, i]))
  return found.sort((a, b) => order.get(a.pr.id)! - order.get(b.pr.id)!).slice(0, n)
}

export const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function rng(seed: string) {
  let h = 1779033703
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), (h = (h << 13) | (h >>> 19))
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

function pick(ids: string[], seed: string, n: number) {
  const rand = rng(seed)
  const a = [...ids].sort()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a.slice(0, n)
}

/** Daily mix: seeded by local date. Walks from a fixed anchor so "never repeat yesterday's trio" is exact. */
export function dailyBests(bests: Best[], date: string, n = 3): Best[] {
  if (bests.length <= n) return [...bests].sort((a, b) => b.weight - a.weight)
  const ids = bests.map((b) => b.liftId)
  const same = (a: string[], b: string[]) => a.every((id) => b.includes(id))
  let prev: string[] = []
  // shortcut: walks up to ~1 year of days from 2026-01-01 each call; fine at this size, cache if it ever shows
  for (let t = new Date(2026, 0, 1); localDate(t) <= date; t.setDate(t.getDate() + 1)) {
    const day = localDate(t)
    let k = 0
    let cur = pick(ids, day, n)
    while (same(cur, prev) && k < 20) cur = pick(ids, `${day}#${++k}`, n)
    prev = cur
  }
  if (!prev.length) prev = pick(ids, date, n) // dates before the anchor
  return bests.filter((b) => prev.includes(b.liftId)).sort((a, b) => b.weight - a.weight)
}
