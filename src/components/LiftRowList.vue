<script setup lang="ts">
import { liftIcon } from '../lib/liftIcons'

export interface LiftRow {
  key: string
  liftId: string
  name: string
  main: string
  sub?: string
  tag?: string // "est."
  gain?: string // "+5 kg", green
}
defineProps<{ rows: LiftRow[]; empty: string }>()
</script>

<template>
  <p v-if="!rows.length" class="hint">{{ empty }}</p>
  <ul v-else class="rows">
    <li v-for="r in rows" :key="r.key">
      <router-link :to="{ path: '/prs', query: { lift: r.liftId } }" class="tx">
        <span class="ico"><component :is="liftIcon(r.name)" :size="20" /></span>
        <span class="tx-l"><b>{{ r.name }}</b><small class="hint">{{ r.sub }}</small></span>
        <span class="tx-r num"><b>{{ r.main }}</b><small v-if="r.tag" class="hint">{{ r.tag }}</small><small v-if="r.gain" class="gain">{{ r.gain }}</small></span>
      </router-link>
    </li>
  </ul>
</template>
