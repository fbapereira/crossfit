<script setup lang="ts">
import { ref, watch } from 'vue'
import { localDate } from '../lib/stats'
import { usePrs } from '../stores/prs'
import { useProfile } from '../stores/profile'
import { convert, trim } from '../lib/units'
import type { PR } from '../types'
import Sheet from './Sheet.vue'

const props = defineProps<{ open: boolean; editing?: PR; liftId?: string }>()
const emit = defineEmits<{ close: [] }>()
const store = usePrs()
const profile = useProfile()

const NEW = '__new__'
const lift = ref('')
const newLift = ref('')
const weight = ref('')
const reps = ref('1')
const date = ref(localDate())
const note = ref('')
const error = ref('')

watch(
  () => props.open,
  (o) => {
    if (!o) return
    const e = props.editing
    lift.value = e?.liftId ?? props.liftId ?? store.lifts[0]?.id ?? ''
    newLift.value = ''
    weight.value = e ? String(trim(convert(e.weight, e.unit, profile.p.unit))) : ''
    reps.value = String(e?.reps ?? 1)
    date.value = e?.date ?? localDate()
    note.value = e?.note ?? ''
    error.value = ''
  },
)

function save() {
  const w = parseFloat(weight.value.replace(',', '.'))
  const r = parseInt(reps.value, 10)
  const liftId = lift.value === NEW ? (newLift.value.trim() ? store.addLift(newLift.value) : '') : lift.value
  if (!liftId || !(w > 0) || !(r >= 1) || !date.value) return void (error.value = 'Lift, weight, reps and date are required.')
  const data = { liftId, weight: w, reps: r, date: date.value, note: note.value.trim() || undefined }
  props.editing ? store.updatePr(props.editing.id, data) : store.addPr(data)
  emit('close')
}
</script>

<template>
  <Sheet :open="open" :title="editing ? 'Edit PR' : 'Add PR'" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <label>Lift
        <select v-model="lift">
          <option v-for="l in store.lifts" :key="l.id" :value="l.id">{{ l.name }}</option>
          <option :value="NEW">+ New lift…</option>
        </select>
      </label>
      <label v-if="lift === NEW">New lift name <input v-model="newLift" type="text" enterkeyhint="next" /></label>
      <div class="grid2">
        <label>Weight ({{ profile.p.unit }}) <input v-model="weight" inputmode="decimal" /></label>
        <label>Reps <input v-model="reps" inputmode="numeric" /></label>
      </div>
      <label>Date <input v-model="date" type="date" /></label>
      <label>Note (optional) <input v-model="note" type="text" /></label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn" type="submit">Save</button>
    </form>
  </Sheet>
</template>
