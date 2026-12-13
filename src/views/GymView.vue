<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGym, type GymExercise, type GymWorkout } from '../stores/gym'
import { useProfile } from '../stores/profile'

const gym = useGym()
const unit = computed(() => useProfile().p.unit)
const phase = ref<'pick' | 'run' | 'done'>('pick')
const picked = ref<Record<string, GymExercise>>({})
const name = ref('')
const idx = ref(0) // position in the flattened list of sets

const toggle = (m: string) => {
  if (picked.value[m]) delete picked.value[m]
  else picked.value[m] = { machine: m, sets: 3, reps: 10, weight: 1 }
}
const chosen = computed(() => gym.machines.filter((m) => picked.value[m]).map((m) => picked.value[m]!))
const valid = computed(() => chosen.value.length > 0 && chosen.value.every((e) => e.sets >= 1 && e.reps >= 1 && e.weight >= 0))
const steps = computed(() => chosen.value.flatMap((e) => Array.from({ length: e.sets }, (_, i) => ({ e, set: i + 1 }))))
const cur = computed(() => steps.value[idx.value])

function load(w: GymWorkout) {
  picked.value = Object.fromEntries(w.exercises.map((e) => [e.machine, { ...e }]))
  name.value = w.name
}
function start() { idx.value = 0; phase.value = 'run' }
function setDone() { if (++idx.value >= steps.value.length) phase.value = 'done' }
function finish(save: boolean) {
  if (save) gym.save(name.value, chosen.value.map((e) => ({ ...e })))
  picked.value = {}; name.value = ''; phase.value = 'pick'
}
</script>

<template>
  <header class="topbar"><h1>Gym</h1></header>

  <template v-if="phase === 'pick'">
    <section v-if="gym.workouts.length">
      <h2>Saved workouts</h2>
      <ul class="rows">
        <li v-for="w in gym.workouts" :key="w.id" class="row">
          <span class="row-name">{{ w.name }}</span>
          <span class="row-main">{{ w.exercises.length }} machines</span>
          <span class="row-sub">{{ w.date }}</span>
          <div class="row-actions">
            <button class="btn" @click="load(w)">Use</button>
            <button class="btn-ghost" @click="gym.remove(w.id)">Delete</button>
          </div>
        </li>
      </ul>
    </section>
    <section>
      <h2>Machines</h2>
      <ul class="rows">
        <li v-for="m in gym.machines" :key="m" class="row machine">
          <label class="check"><input type="checkbox" :checked="!!picked[m]" @change="toggle(m)" /> {{ m }}</label>
          <div v-if="picked[m]" class="grid3 row-sub">
            <label>Sets <input v-model.number="picked[m].sets" type="number" inputmode="numeric" min="1" /></label>
            <label>Reps <input v-model.number="picked[m].reps" type="number" inputmode="numeric" min="1" /></label>
            <label>{{ unit }} <input v-model.number="picked[m].weight" type="number" inputmode="decimal" min="0" step="any" /></label>
          </div>
        </li>
      </ul>
    </section>
    <button class="btn" :disabled="!valid" @click="start">Start workout ({{ chosen.length }})</button>
  </template>

  <section v-else-if="phase === 'run' && cur" class="card run">
    <p class="hint">Set {{ idx + 1 }} of {{ steps.length }}</p>
    <h2>{{ cur.e.machine }}</h2>
    <p class="big num">{{ cur.e.reps }} reps × {{ cur.e.weight }} {{ unit }}</p>
    <p class="hint">Set {{ cur.set }} of {{ cur.e.sets }}</p>
    <button class="btn" @click="setDone">Set done</button>
    <button class="btn-ghost" @click="finish(false)">Cancel workout</button>
  </section>

  <section v-else class="card">
    <h2>Workout complete 🎉</h2>
    <label>Name this workout <input v-model="name" type="text" :placeholder="`Workout ${new Date().toLocaleDateString()}`" /></label>
    <button class="btn" @click="finish(true)">Save workout</button>
    <button class="btn-ghost" @click="finish(false)">Don't save</button>
  </section>
</template>
