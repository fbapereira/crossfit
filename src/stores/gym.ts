import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { MACHINES } from '../lib/machines'
import { localDate } from '../lib/stats'
import { storage } from '../lib/storage'

export interface GymExercise { machine: string; sets: number; reps: number; weight: number }
export interface GymWorkout { id: string; name: string; date: string; exercises: GymExercise[] }

export const useGym = defineStore('gym', () => {
  const workouts = ref<GymWorkout[]>(storage.get('gym', []))
  watch(workouts, (v) => storage.set('gym', v), { deep: true, flush: 'sync' })

  function save(name: string, exercises: GymExercise[]) {
    const w = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name.trim() || `Workout ${localDate()}`, date: localDate(), exercises,
    }
    workouts.value.unshift(w)
    return w
  }
  const remove = (id: string) => void (workouts.value = workouts.value.filter((w) => w.id !== id))
  return { machines: MACHINES, workouts, save, remove }
})
