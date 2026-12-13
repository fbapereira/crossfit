<script setup lang="ts">
import { describeChange, PLATE_COLORS, type PlanStep } from '../lib/plates'
import { fmt } from '../lib/units'
import type { Unit } from '../types'

const props = defineProps<{ step: PlanStep; unit: Unit }>()
const plateStyle = (p: number) => {
  const [background, color] = PLATE_COLORS[props.unit][p] ?? ['#4b5563', '#fff']
  return { '--h': 24 + p * 1.4 + 'px', background, color }
}
</script>

<template>
  <article class="card" :class="{ flagged: step.status !== 'ok' }">
    <h3 class="num">{{ fmt(step.weight, unit) }}</h3>
    <template v-if="step.status === 'belowBar'"><p class="error">Lighter than the bar</p></template>
    <template v-else-if="step.status === 'unloadable'">
      <p class="error">Can't be loaded exactly</p>
      <p class="hint">
        Closest:
        <template v-if="step.nearest?.below !== undefined">{{ fmt(step.nearest.below, unit) }} below</template>
        <template v-if="step.nearest?.below !== undefined && step.nearest?.above !== undefined"> · </template>
        <template v-if="step.nearest?.above !== undefined">{{ fmt(step.nearest.above, unit) }} above</template>
      </p>
    </template>
    <template v-else>
      <div class="bar" aria-hidden="true">
        <span class="sleeve" />
        <span v-for="(p, i) in [...step.plates].reverse()" :key="'l' + i" class="plate" :style="plateStyle(p)">{{ p }}</span>
        <span class="shaft" />
        <span v-for="(p, i) in step.plates" :key="'r' + i" class="plate" :style="plateStyle(p)">{{ p }}</span>
        <span class="sleeve" />
      </div>
      <p class="num">{{ step.plates.length ? step.plates.join(' + ') + ' per side' : 'Empty bar' }}</p>
      <p class="change">{{ describeChange(step) }}</p>
      <p class="hint">{{ step.totalOnBar }} plates on the bar</p>
    </template>
  </article>
</template>
