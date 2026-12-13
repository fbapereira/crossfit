<script setup lang="ts">
import InstallPrompt from './components/InstallPrompt.vue'
import { Calculator, Dumbbell, LayoutDashboard, Trophy } from 'lucide-vue-next'

const tabs = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/prs', label: 'PRs', icon: Trophy },
  { to: '/calculator', label: 'Calculator', icon: Calculator },
  { to: '/gym', label: 'Gym', icon: Dumbbell },
]
</script>

<template>
  <main class="page"><router-view /></main>
  <InstallPrompt />
  <nav class="tabbar" aria-label="Main">
    <router-link v-for="t in tabs" :key="t.to" :to="t.to" class="tab" :aria-label="t.label">
      <component :is="t.icon" :size="26" :stroke-width="1" />
    </router-link>
  </nav>
</template>
