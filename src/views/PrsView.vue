<script setup lang="ts">
import { Trophy } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PrForm from '../components/PrForm.vue'
import PrList from '../components/PrList.vue'
import { fmt } from '../lib/units'
import { newestFirst } from '../lib/stats'
import { usePrs } from '../stores/prs'
import { useProfile } from '../stores/profile'
import type { PR } from '../types'

const store = usePrs()
const profile = useProfile()
const route = useRoute()
const router = useRouter()
const filter = computed({
  get: () => (route.query.lift as string) || '',
  set: (v) => router.replace({ query: v ? { lift: v } : {} }),
})
const items = computed(() => newestFirst(store.prs).filter((p) => !filter.value || p.liftId === filter.value))
const best = computed(() => (filter.value ? store.bestFor(filter.value) : undefined))
const open = ref(false)
const editing = ref<PR>()
const edit = (p?: PR) => ((editing.value = p), (open.value = true))
</script>

<template>
  <header class="topbar"><Trophy :size="28" /><h1>PRs</h1><button class="btn" @click="edit()">Add PR</button></header>
  <label class="field">Lift
    <select v-model="filter">
      <option value="">All lifts</option>
      <option v-for="l in store.lifts" :key="l.id" :value="l.id">{{ l.name }}</option>
    </select>
  </label>
  <p v-if="best" class="card">
    Current best <strong class="num">{{ fmt(best.weight, profile.p.unit) }}</strong>
    <small v-if="best.est" class="tag">estimated</small>
  </p>
  <PrList :items="items" @edit="edit" />
  <PrForm :open="open" :editing="editing" :lift-id="filter || undefined" @close="open = false" />
</template>
