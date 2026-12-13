import { defineStore } from 'pinia'
import { reactive, watch } from 'vue'
import { DEFAULT_BAR } from '../lib/units'
import { storage } from '../lib/storage'
import type { Profile, Unit } from '../types'

export const useProfile = defineStore('profile', () => {
  const p = reactive<Profile>({
    name: 'Athlete', unit: 'kg', rounding: 2.5, barWeight: 20,
    ...storage.get<Partial<Profile>>('profile', {}),
  })
  watch(p, (v) => storage.set('profile', v), { deep: true, flush: 'sync' })

  function setUnit(u: Unit) {
    if (u === p.unit) return
    p.unit = u
    p.barWeight = DEFAULT_BAR[u]
  }
  return { p, setUnit }
})
