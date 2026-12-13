<script setup lang="ts">
const tabs = [
  { to: '/', label: 'Dashboard' },
  { to: '/prs', label: 'PRs' },
  { to: '/calculator', label: 'Calculator' },
]
</script>

<template>
  <main class="page"><router-view /></main>
  <nav class="tabbar" aria-label="Main">
    <router-link v-for="t in tabs" :key="t.to" :to="t.to" class="tab">{{ t.label }}</router-link>
  </nav>
</template>
