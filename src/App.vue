<script setup lang="ts">
import LoginView from './views/LoginView.vue'
import AvatarBadge from './components/AvatarBadge.vue'
import InstallPrompt from './components/InstallPrompt.vue'
import LiftIcon from './components/LiftIcon.vue'
import { Dumbbell, LayoutDashboard, Trophy } from 'lucide-vue-next'

defineProps<{ needsLogin?: boolean }>()

const tabs = [
  { to: '/calculator', label: 'Lift', icon: LiftIcon, accent: true },
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/prs', label: 'PRs', icon: Trophy },
  { to: '/gym', label: 'Gym', icon: Dumbbell },
]
</script>

<template>
  <LoginView v-if="needsLogin" />
  <template v-else>
  <main class="page"><router-view /></main>
  <InstallPrompt />
  <nav class="tabbar" aria-label="Main">
    <router-link v-for="t in tabs" :key="t.to" :to="t.to" class="tab" :class="{ accent: t.accent }" :aria-label="t.label">
      <component :is="t.icon" :size="26" :stroke-width="t.accent ? 1.5 : 1" />
    </router-link>
    <router-link to="/profile" class="tab" aria-label="Profile"><AvatarBadge :size="34" /></router-link>
  </nav>
  </template>
</template>
