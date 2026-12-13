import { describe, expect, it } from 'vitest'
import { describeChange, planPlates, planTotals } from '../src/lib/plates'

const plan = (w: number[], plates = [20, 10], bar = 20) => planPlates(w, 'kg', bar, plates)

// Baseline: each weight planned alone with the fewest plates, removals counted in sequence.
function independentRemovals(weights: number[], plates: number[], bar: number) {
  let prev: Record<number, number> = {}
  let removed = 0
  for (const w of weights) {
    const s = planPlates([w], 'kg', bar, plates)[0]!
    if (s.status !== 'ok') continue
    const cur: Record<number, number> = {}
    s.plates.forEach((p) => (cur[p] = (cur[p] ?? 0) + 1))
    for (const p of Object.keys(prev)) removed += Math.max(0, (prev[+p] ?? 0) - (cur[+p] ?? 0))
    prev = cur
  }
  return removed
}

describe('plates', () => {
  it('AC-15: 20/40/60 never removes a plate', () => {
    const s = plan([20, 40, 60])
    expect(s.map((x) => x.plates)).toEqual([[], [10], [10, 10]])
    expect(planTotals(s)).toEqual({ removed: 0, added: 2 })
    expect(describeChange(s[2]!)).toBe('Add 1 x 10 per side')
    expect(s[2]!.totalOnBar).toBe(4)
  })

  it('single weight uses the fewest plates', () => {
    expect(planPlates([100], 'kg', 20)[0]!.plates).toEqual([25, 15])
  })

  it('flags below bar and unloadable weights with neighbours', () => {
    const [a, b] = plan([10, 41])
    expect(a!.status).toBe('belowBar')
    expect(b!.status).toBe('unloadable')
    expect(b!.nearest).toEqual({ below: 40, above: 60 })
  })

  it('handles descending sequences and skips flagged steps', () => {
    const s = plan([60, 41, 40])
    expect(planTotals(s)).toEqual({ removed: 1, added: 2 })
  })

  it('AC-16: never removes more than planning each weight independently', () => {
    const plates = [25, 20, 15, 10, 5, 2.5, 1.25]
    let seed = 7
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let t = 0; t < 40; t++) {
      const ws = Array.from({ length: 5 }, () => 20 + 2.5 * Math.round(rnd() * 60))
      expect(planTotals(planPlates(ws, 'kg', 20, plates)).removed).toBeLessThanOrEqual(
        independentRemovals(ws, plates, 20),
      )
    }
  })
})
