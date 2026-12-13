<script setup lang="ts">
import { computed } from 'vue'
import { avatarUri } from '../lib/avatars'
import { useProfile } from '../stores/profile'

const profile = useProfile()
const props = defineProps<{ size?: number }>()
const src = computed(() => avatarUri(profile.p.avatar ?? profile.p.name))
</script>

<template>
  <img class="avatar" :src="src" alt="" :style="{ '--size': (props.size ?? 44) + 'px' }" />
</template>
