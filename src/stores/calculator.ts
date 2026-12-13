import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { calcWeight } from '../lib/calc'
import type { CalcRow } from '../types'
import { usePrs } from './prs'
import { useProfile } from './profile'

export const PRESETS = [50, 55, 60, 65, 70, 75, 80, 85, 90, 95]

// Session-level state (not persisted), per spec section 5.
export const useCalculator = defineStore('calculator', () => {
  const prs = usePrs()
  const profile = useProfile()
  const liftId = ref('') // '' = manual 1RM
  const manual = ref<number | null>(null)
  const percentages = ref<number[]>([65, 75, 85])
  const overrides = ref<Record<number, number>>({})

  const oneRM = computed(() => (liftId.value ? prs.bestFor(liftId.value)?.weight : manual.value) ?? null)
  const rows = computed<CalcRow[]>(() =>
    oneRM.value === null
      ? []
      : percentages.value.map((percentage) => ({
          percentage,
          calculated: calcWeight(oneRM.value!, percentage, profile.p.rounding),
          override: overrides.value[percentage],
        })),
  )

  function togglePct(p: number) {
    if (percentages.value.includes(p)) {
      percentages.value = percentages.value.filter((x) => x !== p)
      delete overrides.value[p]
    } else percentages.value.push(p)
  }
  const addCustom = (p: number) => p >= 1 && p <= 200 && (percentages.value.includes(p) || percentages.value.push(p))
  const setOverride = (p: number, v: number) => void (overrides.value[p] = v)
  const resetRow = (p: number) => void delete overrides.value[p]
  const resetAll = () => void (overrides.value = {})

  return { liftId, manual, percentages, overrides, oneRM, rows, togglePct, addCustom, setOverride, resetRow, resetAll }
})
