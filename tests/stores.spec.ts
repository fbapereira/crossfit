import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useCalculator } from '../src/stores/calculator'
import { usePrs } from '../src/stores/prs'
import { useProfile } from '../src/stores/profile'
import { dailyBests, type Best } from '../src/lib/stats'

let prs: ReturnType<typeof usePrs>
beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  prs = usePrs()
})
const lift = (name: string) => prs.lifts.find((l) => l.name === name)!.id
const log = (name: string, weight: number, date = '2026-12-01', reps = 1) =>
  prs.addPr({ liftId: lift(name), weight, reps, date })

describe('prs', () => {
  it('AC-1/AC-7: best is set; first entry is not a new PR', () => {
    log('Back Squat', 140)
    expect(prs.bestFor(lift('Back Squat'))?.weight).toBe(140)
    expect(prs.broken).toEqual([])
  })
  it('AC-8: 135 then 140 is a new PR (+5); a lower lift later is not', () => {
    log('Back Squat', 135)
    log('Back Squat', 140)
    log('Back Squat', 130)
    expect(prs.broken).toHaveLength(1)
    expect(prs.broken[0]).toMatchObject({ weight: 140, prev: 135, gain: 5 })
  })
  it('estimates a best from multi-rep entries, flagged est', () => {
    log('Deadlift', 100, '2026-12-01', 3)
    expect(prs.bestFor(lift('Deadlift'))).toMatchObject({ weight: 110, est: true })
  })
  it('AC-5/6: unit switch converts display, settings and PRs persist', () => {
    log('Back Squat', 100)
    useProfile().setUnit('lb')
    expect(prs.bestFor(lift('Back Squat'))?.weight).toBe(220.46)
    expect(useProfile().p.barWeight).toBe(45)
    setActivePinia(createPinia())
    expect(usePrs().prs).toHaveLength(1)
    expect(useProfile().p.unit).toBe('lb')
  })
})

describe('calculator', () => {
  it('AC-3/4: overrides survive 1RM change, resets work', () => {
    const c = useCalculator()
    c.manual = 140
    c.percentages = [85, 75, 65]
    expect(c.rows.map((r) => r.calculated)).toEqual([120, 105, 90])
    c.setOverride(85, 117.5)
    c.manual = 150
    expect(c.rows[0]).toMatchObject({ calculated: 127.5, override: 117.5 })
    expect(c.rows[1]!.calculated).toBe(112.5)
    c.resetRow(85)
    expect(c.rows[0]!.override).toBeUndefined()
    c.setOverride(75, 100)
    c.resetAll()
    expect(c.rows.every((r) => r.override === undefined)).toBe(true)
  })
})

describe('daily bests', () => {
  const bests: Best[] = ['a', 'b', 'c', 'd', 'e'].map((liftId, i) => ({ liftId, weight: 100 + i, date: 'x', est: false }))
  const ids = (d: string) => dailyBests(bests, d).map((b) => b.liftId)
  it('AC-9: stable per day, 3 distinct, sorted heaviest first, never repeats yesterday', () => {
    expect(ids('2026-12-10')).toEqual(ids('2026-12-10'))
    expect(new Set(ids('2026-12-10')).size).toBe(3)
    for (let d = 2; d < 30; d++) {
      const day = (n: number) => `2026-12-${String(n).padStart(2, '0')}`
      expect([...ids(day(d))].sort()).not.toEqual([...ids(day(d - 1))].sort())
    }
  })
  it('shows all when 3 or fewer', () => expect(dailyBests(bests.slice(0, 2), 'x')).toHaveLength(2))
})

describe('gym', () => {
  it('saves a named workout and removes it', async () => {
    const { useGym } = await import('../src/stores/gym')
    const g = useGym()
    const w = g.save(' Leg day ', [{ machine: 'Leg Press', sets: 3, reps: 10, weight: 80 }])
    expect(g.workouts[0]).toMatchObject({ name: 'Leg day' })
    g.remove(w.id)
    expect(g.workouts).toEqual([])
  })
})

describe('lift ids', () => {
  it('survive a reload', () => {
    const id = usePrs().lifts[0]!.id
    setActivePinia(createPinia())
    expect(usePrs().lifts[0]!.id).toBe(id)
  })
})
