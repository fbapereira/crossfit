<script setup lang="ts">
import { GripVertical, X } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { planPlates } from '../lib/plates'
import { localDate } from '../lib/stats'
import { usePrs } from '../stores/prs'
import { useProfile } from '../stores/profile'
import PlateStep from './PlateStep.vue'
import Sheet from './Sheet.vue'

const props = defineProps<{ open: boolean; weights: number[]; liftId?: string }>()
const emit = defineEmits<{ close: [] }>()
const profile = useProfile()
const prs = usePrs()

const list = ref<number[]>([])
const input = ref('')
const running = ref(false)
const idx = ref(0)
watch(() => props.open, (o) => o && ((list.value = [...props.weights]), (input.value = ''), (running.value = false)))

function add() {
  const v = parseFloat(input.value.replace(',', '.'))
  if (v > 0) (list.value.push(v), (input.value = ''))
}
function move(i: number, j: number) {
  if (j >= 0 && j < list.value.length) list.value.splice(j, 0, ...list.value.splice(i, 1))
}
// drag by the handle (pointer events, so it works on touch); arrow keys on the handle reorder too
const dragging = ref<number | null>(null)
function drag(e: PointerEvent) {
  if (dragging.value === null) return
  const row = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-i]')
  const j = row ? Number(row.dataset.i) : dragging.value
  if (j !== dragging.value) (move(dragging.value, j), (dragging.value = j))
}
const plan = computed(() => planPlates(list.value, profile.p.unit, profile.p.barWeight))
const go = () => ((idx.value = 0), (running.value = true))
function done() {
  // each Done logs the lift as a PR entry (1 rep); without a chosen lift it only advances
  if (props.liftId) prs.addPr({ liftId: props.liftId, weight: list.value[idx.value]!, reps: 1, date: localDate() })
  if (++idx.value >= list.value.length) emit('close')
}
</script>

<template>
  <Sheet :open="open" :title="running ? `Lift ${idx + 1} of ${list.length}` : 'Backlog'" @close="emit('close')">
    <template v-if="running && plan[idx]">
      <PlateStep :step="plan[idx]!" :unit="profile.p.unit" />
      <p v-if="!liftId" class="hint">Pick an exercise in the calculator to log lifts.</p>
      <button class="btn" @click="done">Done{{ liftId ? ' — log it' : '' }}</button>
      <button class="btn-ghost" @click="running = false">Back to the list</button>
    </template>
    <template v-else>
      <form class="inline" @submit.prevent="add">
        <input v-model="input" inputmode="decimal" :placeholder="`Weight (${profile.p.unit})`" aria-label="Weight to add" />
        <button class="btn" type="submit">Add weight</button>
      </form>
      <p v-if="!list.length" class="hint">Add one or more weights to plan the bar.</p>
      <ul class="rows">
        <li v-for="(w, i) in list" :key="i" class="row order" :class="{ lifted: dragging === i }" :data-i="i">
          <button class="icon-btn handle" :aria-label="`Reorder ${w}`" @pointerdown.prevent="(e) => ((e.target as HTMLElement).setPointerCapture(e.pointerId), (dragging = i))"
            @pointermove="drag" @pointerup="dragging = null" @pointercancel="dragging = null"
            @keydown.up.prevent="move(i, i - 1)" @keydown.down.prevent="move(i, i + 1)"><GripVertical :size="20" /></button>
          <span class="num row-name">{{ i + 1 }}. {{ w }} {{ profile.p.unit }}</span>
          <button class="icon-btn" :aria-label="`Remove ${w}`" @click="list.splice(i, 1)"><X :size="18" /></button>
        </li>
      </ul>
      <button class="btn" :disabled="!list.length" @click="go">Go</button>
      <PlateStep v-for="(s, i) in plan" :key="i" :step="s" :unit="profile.p.unit" />
    </template>
  </Sheet>
</template>
