import { describe, expect, it } from 'vitest'
import { calcWeight, displayValue, estimate1RM } from '../src/lib/calc'

describe('calc', () => {
  it('AC-2: 140 @ 85/75/65, step 2.5', () => {
    expect([85, 75, 65].map((p) => calcWeight(140, p, 2.5))).toEqual([120, 105, 90])
  })
  it('no rounding when step is 0', () => expect(calcWeight(140, 85, 0)).toBe(119))
  it('estimates 1RM with Epley', () => {
    expect(estimate1RM(100, 1)).toBe(100)
    expect(estimate1RM(100, 3)).toBeCloseTo(110)
  })
  it('override wins', () => {
    expect(displayValue({ percentage: 85, calculated: 120, override: 117.5 })).toBe(117.5)
    expect(displayValue({ percentage: 85, calculated: 120 })).toBe(120)
  })
})
