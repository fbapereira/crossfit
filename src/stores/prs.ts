import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { storage } from '../lib/storage'
import { bestsByLift, dailyBests, lastLifts, localDate, newPrs } from '../lib/stats'
import type { Lift, PR } from '../types'
import { useProfile } from './profile'

const SEED = ['Back Squat', 'Front Squat', 'Deadlift', 'Clean', 'Snatch', 'Clean & Jerk', 'Shoulder Press', 'Bench Press']
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

export const usePrs = defineStore('prs', () => {
  const profile = useProfile()
  const lifts = ref<Lift[]>(storage.get('lifts', SEED.map((name) => ({ id: uid(), name }))))
  const prs = ref<PR[]>(storage.get('prs', []))
  // seed ids are random: persist now, or a refresh re-seeds new ids and orphans every PR
  storage.set('lifts', lifts.value)
  watch(lifts, (v) => storage.set('lifts', v), { deep: true, flush: 'sync' })
  watch(prs, (v) => storage.set('prs', v), { deep: true, flush: 'sync' })

  const unit = computed(() => profile.p.unit)
  const liftName = (id: string) => lifts.value.find((l) => l.id === id)?.name ?? 'Unknown'
  const bests = computed(() => bestsByLift(prs.value, unit.value))
  const bestFor = (liftId: string) => bests.value.find((b) => b.liftId === liftId)
  const last = computed(() => lastLifts(prs.value))
  const broken = computed(() => newPrs(prs.value, unit.value))
  const mix = computed(() => dailyBests(bests.value, localDate()))

  function addLift(name: string) {
    const n = name.trim()
    const hit = lifts.value.find((l) => l.name.toLowerCase() === n.toLowerCase())
    if (hit) return hit.id
    const id = uid()
    lifts.value.push({ id, name: n })
    return id
  }
  const addPr = (pr: Omit<PR, 'id' | 'unit'>) => void prs.value.push({ ...pr, id: uid(), unit: unit.value })
  function updatePr(id: string, pr: Omit<PR, 'id' | 'unit'>) {
    const i = prs.value.findIndex((x) => x.id === id)
    if (i >= 0) prs.value[i] = { ...pr, id, unit: unit.value }
  }
  const removePr = (id: string) => void (prs.value = prs.value.filter((x) => x.id !== id))

  return { lifts, prs, liftName, bests, bestFor, last, broken, mix, addLift, addPr, updatePr, removePr }
})
