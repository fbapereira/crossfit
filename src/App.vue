<script setup lang="ts">
import { Calculator, Dumbbell, LayoutDashboard } from 'lucide-vue-next'

const tabs = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/prs', label: 'PRs', icon: Dumbbell },
  { to: '/calculator', label: 'Calculator', icon: Calculator },
]
</script>

<template>
  <main class="page"><router-view /></main>
  <nav class="tabbar" aria-label="Main">
    <router-link v-for="t in tabs" :key="t.to" :to="t.to" class="tab" :aria-label="t.label">
      <component :is="t.icon" :size="26" />
    </router-link>
  </nav>
</template>
