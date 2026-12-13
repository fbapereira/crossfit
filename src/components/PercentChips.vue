<script setup lang="ts">
import { ref } from 'vue'
import { PRESETS, useCalculator } from '../stores/calculator'

const calc = useCalculator()
const custom = ref('')
function add() {
  const v = parseFloat(custom.value.replace(',', '.'))
  if (calc.addCustom(v)) custom.value = ''
}
const all = () => [...new Set([...PRESETS, ...calc.percentages])].sort((a, b) => a - b)
</script>

<template>
  <div class="chips" role="group" aria-label="Percentages">
    <button v-for="p in all()" :key="p" class="chip" :class="{ on: calc.percentages.includes(p) }"
      :aria-pressed="calc.percentages.includes(p)" @click="calc.togglePct(p)">{{ p }}%</button>
  </div>
  <form class="inline" @submit.prevent="add">
    <input v-model="custom" inputmode="decimal" placeholder="Custom % (1–200)" aria-label="Custom percentage" />
    <button class="btn" type="submit">Add</button>
  </form>
</template>
