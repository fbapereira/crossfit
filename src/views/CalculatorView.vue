<script setup lang="ts">
import { Calculator } from 'lucide-vue-next'
import { ref } from 'vue'
import PercentChips from '../components/PercentChips.vue'
import PlatePlanner from '../components/PlatePlanner.vue'
import ResultsTable from '../components/ResultsTable.vue'
import { displayValue } from '../lib/calc'
import { usePrs } from '../stores/prs'
import { useCalculator } from '../stores/calculator'
import { useProfile } from '../stores/profile'

const store = usePrs()
const calc = useCalculator()
const profile = useProfile()
const open = ref(false)
const weights = ref<number[]>([])
const plan = (w: number[]) => ((weights.value = w), (open.value = true))
const manualText = ref(calc.manual === null ? '' : String(calc.manual))
const setManual = () => (calc.manual = parseFloat(manualText.value.replace(',', '.')) || null)
</script>

<template>
  <header class="topbar"><Calculator :size="28" /><h1>Calculator</h1></header>
  <section class="stack">
    <h2>Pick the exercise</h2>
    <select v-model="calc.liftId" aria-label="Exercise">
      <option value="">Manual 1RM</option>
      <option v-for="l in store.lifts" :key="l.id" :value="l.id">{{ l.name }}{{ store.bestFor(l.id) ? '' : ' (no PR)' }}</option>
    </select>
    <label v-if="!calc.liftId" class="field">1RM ({{ profile.p.unit }})
      <input v-model="manualText" inputmode="decimal" @input="setManual" />
    </label>
    <p v-else class="card">
      <template v-if="calc.oneRM !== null">1RM <strong class="num">{{ calc.oneRM }} {{ profile.p.unit }}</strong></template>
      <template v-else>No PR logged for this lift yet.</template>
    </p>
  </section>
  <section class="stack">
    <h2>Pick the percentages</h2>
    <PercentChips />
  </section>
  <section class="stack">
    <h2>Results for the plates</h2>
    <button class="btn" :disabled="!calc.rows.length" @click="plan(calc.rows.map(displayValue))">Add these lifts to your backlog</button>
    <ResultsTable @plate="(w) => plan([w])" />
  </section>
  <PlatePlanner :open="open" :weights="weights" :lift-id="calc.liftId || undefined" @close="open = false" />
</template>
