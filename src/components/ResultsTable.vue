<script setup lang="ts">
import { displayValue } from '../lib/calc'
import { fmt, trim } from '../lib/units'
import { useCalculator } from '../stores/calculator'
import { useProfile } from '../stores/profile'

defineEmits<{ plate: [weight: number] }>()
const calc = useCalculator()
const profile = useProfile()

function commit(pct: number, e: Event) {
  const input = e.target as HTMLInputElement
  const v = parseFloat(input.value.replace(',', '.'))
  if (input.value.trim() === '') calc.resetRow(pct)
  else if (v > 0) calc.setOverride(pct, v)
  const row = calc.rows.find((r) => r.percentage === pct)
  input.value = String(trim(row ? displayValue(row) : 0))
}
</script>

<template>
  <p v-if="!calc.rows.length" class="hint">Pick a lift or type a 1RM, then choose percentages.</p>
  <ul v-else class="rows">
    <li v-for="r in calc.rows" :key="r.percentage" class="row calc-row" :class="{ over: r.override !== undefined }">
      <span class="pct num">{{ r.percentage }}%</span>
      <span class="val">
        <input class="num big" inputmode="decimal" :value="trim(displayValue(r))" :aria-label="`${r.percentage}% weight`"
          @change="commit(r.percentage, $event)" />
        <span class="unit">{{ profile.p.unit }}</span>
      </span>
      <span v-if="r.override !== undefined" class="orig">
        <span class="marker">Override</span> was {{ fmt(r.calculated, profile.p.unit) }}
        <button class="btn-ghost marker" @click="calc.resetRow(r.percentage)">Reset</button>
      </span>
      <button class="icon-btn" :aria-label="`Plates for ${r.percentage}%`" @click="$emit('plate', displayValue(r))">🏋️</button>
    </li>
  </ul>
</template>
