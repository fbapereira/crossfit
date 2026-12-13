import type { Unit } from '../types'

export const PLATES: Record<Unit, number[]> = {
  kg: [25, 20, 15, 10, 5, 2.5, 1.25, 0.5],
  lb: [45, 35, 25, 10, 5, 2.5],
}
// Standard competition colours [background, text]; sub-5kg and lb sets follow the same idea.
export const PLATE_COLORS: Record<Unit, Record<number, [string, string]>> = {
  kg: {
    25: ['#d62828', '#fff'], 20: ['#1e5eff', '#fff'], 15: ['#facc15', '#111'], 10: ['#15803d', '#fff'],
    5: ['#4b5563', '#fff'], 2.5: ['#111827', '#fff'], 1.25: ['#cbd5e1', '#111'], 0.5: ['#f1f5f9', '#111'],
  },
  lb: {
    45: ['#1e5eff', '#fff'], 35: ['#facc15', '#111'], 25: ['#15803d', '#fff'],
    10: ['#4b5563', '#fff'], 5: ['#cbd5e1', '#111'], 2.5: ['#111827', '#fff'],
  },
}
export const BARS: Record<Unit, number[]> = { kg: [20, 15], lb: [45, 35] }
export const MAX_PER_SIDE = 8

const S = 100 // work in integer hundredths to avoid float drift
type Combo = number[] // count per plate, aligned with the (descending) plate list
type Cost = [removed: number, added: number, total: number]

export interface PlanStep {
  weight: number
  status: 'ok' | 'belowBar' | 'unloadable'
  plates: number[] // per side, largest to smallest
  added: Record<number, number>
  removed: Record<number, number>
  totalOnBar: number // both sides
  nearest?: { below?: number; above?: number }
}

/** Every per-side combination reaching `target` (scaled) exactly. */
function combosFor(target: number, plates: number[], max: number): Combo[] {
  const out: Combo[] = []
  const cur: Combo = plates.map(() => 0)
  const go = (i: number, rem: number, left: number) => {
    if (i === plates.length) {
      if (rem === 0) out.push([...cur])
      return
    }
    const p = plates[i]!
    for (let c = Math.min(left, Math.floor(rem / p)); c >= 0; c--) {
      cur[i] = c
      go(i + 1, rem - c * p, left - c)
    }
    cur[i] = 0
  }
  go(0, target, max)
  return out
}

function reachableSums(plates: number[], max: number): number[] {
  const sums = new Set<number>()
  const go = (i: number, sum: number, left: number) => {
    if (i === plates.length) return void sums.add(sum)
    for (let c = 0; c <= left; c++) go(i + 1, sum + c * plates[i]!, left - c)
  }
  go(0, 0, max)
  return [...sums].sort((a, b) => a - b)
}

const cmp = (a: Cost, b: Cost) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]

export function planPlates(
  weights: number[],
  unit: Unit,
  bar: number,
  plateList: number[] = PLATES[unit],
  max = MAX_PER_SIDE,
): PlanStep[] {
  const plates = [...plateList].sort((a, b) => b - a)
  const scaled = plates.map((p) => Math.round(p * S))
  const sums = reachableSums(scaled, max)

  const steps: PlanStep[] = weights.map((weight) => ({
    weight, status: 'ok', plates: [], added: {}, removed: {}, totalOnBar: 0,
  }))
  const options = new Map<number, Combo[]>() // step index -> candidate combos

  weights.forEach((w, i) => {
    const step = steps[i]!
    if (w < bar) return void (step.status = 'belowBar')
    const t = ((w - bar) / 2) * S
    const combos = Math.abs(t - Math.round(t)) < 1e-6 ? combosFor(Math.round(t), scaled, max) : []
    if (combos.length) return void options.set(i, combos)
    step.status = 'unloadable'
    const below = [...sums].reverse().find((s) => bar + (2 * s) / S < w)
    const above = sums.find((s) => bar + (2 * s) / S > w)
    step.nearest = {
      below: below === undefined ? undefined : bar + (2 * below) / S,
      above: above === undefined ? undefined : bar + (2 * above) / S,
    }
  })

  // DP over loadable steps; state = chosen combo, cost = (removed, added, plates) lexicographic.
  type Node = { combo: Combo; cost: Cost; prev?: Node }
  let layer: Node[] = [{ combo: plates.map(() => 0), cost: [0, 0, 0] }]
  const order = [...options.keys()]
  for (const i of order) {
    layer = options.get(i)!.map((combo) => {
      let best: Node | undefined
      let bestCost: Cost | undefined
      for (const p of layer) {
        let r = 0, a = 0
        combo.forEach((c, k) => {
          const d = c - p.combo[k]!
          if (d > 0) a += d
          else r -= d
        })
        const cost: Cost = [p.cost[0] + r, p.cost[1] + a, p.cost[2] + combo.reduce((x, y) => x + y, 0)]
        if (!bestCost || cmp(cost, bestCost) < 0) [best, bestCost] = [p, cost]
      }
      return { combo, cost: bestCost!, prev: best }
    })
  }
  const end = layer.reduce((x, y) => (cmp(y.cost, x.cost) < 0 ? y : x))
  const chosen: Combo[] = []
  for (let n: Node | undefined = end; n?.prev; n = n.prev) chosen.unshift(n.combo)

  let prev: Combo = plates.map(() => 0)
  order.forEach((i, k) => {
    const combo = chosen[k]!
    const step = steps[i]!
    combo.forEach((c, j) => {
      const p = plates[j]!
      for (let x = 0; x < c; x++) step.plates.push(p)
      const d = c - prev[j]!
      if (d > 0) step.added[p] = d
      if (d < 0) step.removed[p] = -d
    })
    step.totalOnBar = step.plates.length * 2
    prev = combo
  })
  return steps
}

export function describeChange(s: PlanStep): string {
  const parts = [
    ...Object.entries(s.removed).sort((a, b) => +b[0] - +a[0]).map(([p, n]) => `Remove ${n} x ${p} per side`),
    ...Object.entries(s.added).sort((a, b) => +b[0] - +a[0]).map(([p, n]) => `Add ${n} x ${p} per side`),
  ]
  return parts.join(', ') || 'No change'
}

export function planTotals(steps: PlanStep[]) {
  const sum = (r: Record<number, number>) => Object.values(r).reduce((a, b) => a + b, 0)
  return {
    removed: steps.reduce((a, s) => a + sum(s.removed), 0),
    added: steps.reduce((a, s) => a + sum(s.added), 0),
  }
}
