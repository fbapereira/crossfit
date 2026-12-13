<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BARS, planPlates } from '../lib/plates'
import { useProfile } from '../stores/profile'
import PlateStep from './PlateStep.vue'
import Sheet from './Sheet.vue'

const props = defineProps<{ open: boolean; weights: number[] }>()
const emit = defineEmits<{ close: [] }>()
const profile = useProfile()

const list = ref<number[]>([])
const input = ref('')
watch(() => props.open, (o) => o && ((list.value = [...props.weights]), (input.value = '')))

function add() {
  const v = parseFloat(input.value.replace(',', '.'))
  if (v > 0) (list.value.push(v), (input.value = ''))
}
const plan = computed(() => planPlates(list.value, profile.p.unit, profile.p.barWeight))
</script>

<template>
  <Sheet :open="open" title="Plate helper" @close="emit('close')">
    <label class="field">Bar ({{ profile.p.unit }})
      <span class="seg">
        <button v-for="b in BARS[profile.p.unit]" :key="b" :class="{ on: profile.p.barWeight === b }"
          @click="profile.p.barWeight = b">{{ b }}</button>
      </span>
    </label>
    <form class="inline" @submit.prevent="add">
      <input v-model="input" inputmode="decimal" :placeholder="`Weight (${profile.p.unit})`" aria-label="Weight to add" />
      <button class="btn" type="submit">Add weight</button>
    </form>
    <div class="chips">
      <button v-for="(w, i) in list" :key="i" class="chip on" :aria-label="`Remove ${w}`" @click="list.splice(i, 1)">{{ w }} ✕</button>
    </div>
    <p v-if="!list.length" class="hint">Add one or more weights to plan the bar.</p>
    <PlateStep v-for="(s, i) in plan" :key="i" :step="s" :unit="profile.p.unit" />
  </Sheet>
</template>
