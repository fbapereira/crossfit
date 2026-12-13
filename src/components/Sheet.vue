<script setup lang="ts">
defineProps<{ open: boolean; title: string }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <div v-if="open" class="sheet-backdrop" @click.self="$emit('close')">
    <section class="sheet" role="dialog" :aria-label="title">
      <header class="sheet-head">
        <h2>{{ title }}</h2>
        <button class="icon-btn" aria-label="Close" @click="$emit('close')">✕</button>
      </header>
      <slot />
    </section>
  </div>
</template>
