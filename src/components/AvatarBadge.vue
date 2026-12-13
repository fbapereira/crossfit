<script setup lang="ts">
import { computed } from 'vue'
import { useProfile } from '../stores/profile'

const profile = useProfile()
const props = defineProps<{ size?: number }>()
const initials = computed(
  () => profile.p.name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?',
)
</script>

<template>
  <span class="avatar" :style="{ '--size': (props.size ?? 44) + 'px' }" aria-hidden="true">
    {{ profile.p.avatar ?? initials }}
  </span>
</template>
