<script setup lang="ts">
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
      <router-link :to="{ path: '/prs', query: { lift: r.liftId } }" class="row">
        <span class="row-name">{{ r.name }}</span>
        <span class="row-main num">
          {{ r.main }} <small v-if="r.tag" class="tag">{{ r.tag }}</small>
          <small v-if="r.gain" class="gain">{{ r.gain }}</small>
        </span>
        <span v-if="r.sub" class="row-sub">{{ r.sub }}</span>
      </router-link>
    </li>
  </ul>
</template>
