<script setup lang="ts">
import { X } from 'lucide-vue-next'

defineProps<{ open: boolean }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <div v-if="open" class="fullscreen" role="dialog" aria-label="What is a PR?">
    <header class="sheet-head">
      <h2>What is a PR?</h2>
      <button class="icon-btn" aria-label="Close" @click="$emit('close')"><X :size="24" /></button>
    </header>
    <p>A <strong>PR</strong> (personal record), also called a personal best, is the best result you have ever achieved in a given lift, movement or workout.</p>
    <h3>How it works here</h3>
    <p>Every time you log a lift, the app compares it with your previous best for that lift. If it is heavier (or its estimated one-rep max is higher), it counts as a new PR and appears under <strong>New PRs</strong> with the gain.</p>
    <h3>Why track them</h3>
    <p>A PR shows real progress over time, gives you a target for the next session, and keeps training motivating.</p>
    <p class="hint">Tip: an <em>est.</em> value is an estimated one-rep max calculated from a heavier set of several reps.</p>
  </div>
</template>
