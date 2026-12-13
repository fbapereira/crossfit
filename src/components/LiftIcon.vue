<script setup lang="ts">
// Lucide has no weightlifter, so this is a matching stroke icon: a figure holding a barbell overhead.
withDefaults(defineProps<{ size?: number; strokeWidth?: number }>(), { size: 24, strokeWidth: 2 })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M2 4h20M4 2v4M20 2v4" />
    <circle cx="12" cy="8" r="1.5" />
    <path d="M7 4l4 6M17 4l-4 6M12 10v6M12 16l-3 6M12 16l3 6" />
  </svg>
</template>
