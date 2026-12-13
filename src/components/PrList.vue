<script setup lang="ts">
import { estimate1RM } from '../lib/calc'
import { convert, fmt } from '../lib/units'
import { usePrs } from '../stores/prs'
import { useProfile } from '../stores/profile'
import type { PR } from '../types'

defineProps<{ items: PR[] }>()
defineEmits<{ edit: [pr: PR] }>()
const store = usePrs()
const profile = useProfile()
const show = (p: PR) => convert(p.weight, p.unit, profile.p.unit)
</script>

<template>
  <p v-if="!items.length" class="hint">Log a PR to see it here</p>
  <ul v-else class="rows">
    <li v-for="p in items" :key="p.id" class="row pr-row">
      <span class="row-name">{{ store.liftName(p.liftId) }}</span>
      <span class="row-main num">
        {{ fmt(show(p), profile.p.unit) }} × {{ p.reps }}
        <small v-if="p.reps > 1" class="tag">est. 1RM {{ fmt(convert(estimate1RM(p.weight, p.reps), p.unit, profile.p.unit), profile.p.unit) }}</small>
      </span>
      <span class="row-sub">{{ p.date }}<template v-if="p.note"> · {{ p.note }}</template></span>
      <span class="row-actions">
        <button class="btn-ghost" @click="$emit('edit', p)">Edit</button>
        <button class="btn-ghost" @click="store.removePr(p.id)">Delete</button>
      </span>
    </li>
  </ul>
</template>
