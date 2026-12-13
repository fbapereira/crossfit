<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { storage } from '../lib/storage'

// shortcut: beforeinstallprompt is Chromium-only; iOS Safari has no install API, add a hint if needed.
const event = ref<any>(null)
const dismissed = ref(storage.get<boolean>('installDismissed', false))

const onPrompt = (e: Event) => { e.preventDefault(); event.value = e }
const onInstalled = () => { event.value = null }
onMounted(() => {
  window.addEventListener('beforeinstallprompt', onPrompt)
  window.addEventListener('appinstalled', onInstalled)
})
onUnmounted(() => {
  window.removeEventListener('beforeinstallprompt', onPrompt)
  window.removeEventListener('appinstalled', onInstalled)
})

async function install() {
  event.value.prompt()
  await event.value.userChoice
  event.value = null
}
function dismiss() {
  dismissed.value = true
  storage.set('installDismissed', true)
}
</script>

<template>
  <div v-if="event && !dismissed" class="install" role="region" aria-label="Install app">
    <p>Install now, don't lose it.</p>
    <button class="btn-ghost" @click="dismiss">Not now</button>
    <button class="btn" @click="install">Install</button>
  </div>
</template>
