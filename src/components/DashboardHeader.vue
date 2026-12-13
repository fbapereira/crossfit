<script setup lang="ts">
import { useProfile } from '../stores/profile'

const profile = useProfile()
</script>

<template>
  <header class="topbar"><h1>{{ profile.p.name }}</h1></header>
</template>
