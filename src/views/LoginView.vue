<script setup lang="ts">
import { ref } from 'vue'
import { supabase } from '../lib/cloud'

const email = ref('')
const password = ref('')
const msg = ref('')

async function go(signUp: boolean) {
  msg.value = ''
  const creds = { email: email.value.trim(), password: password.value }
  const { data, error } = signUp ? await supabase!.auth.signUp(creds) : await supabase!.auth.signInWithPassword(creds)
  if (error) msg.value = error.message
  else if (!data.session) msg.value = 'Check your email to confirm your account, then sign in.'
  else location.reload() // main.ts hydrates on load
}

const social = (provider: 'google' | 'facebook') =>
  supabase!.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin } })
</script>

<template>
  <main class="page">
    <h1 class="login-title">CrossFit</h1>
    <form class="form" @submit.prevent="go(false)">
      <label>Email <input v-model="email" type="email" autocomplete="email" required /></label>
      <label>Password <input v-model="password" type="password" autocomplete="current-password" minlength="6" required /></label>
      <p v-if="msg" class="error" role="alert">{{ msg }}</p>
      <button class="btn" type="submit">Sign in</button>
      <button class="btn-ghost" type="button" @click="go(true)">Create account</button>
      <p class="hint center">or continue with</p>
      <div class="grid2">
        <button class="chip" type="button" @click="social('google')">Google</button>
        <button class="chip" type="button" @click="social('facebook')">Facebook</button>
      </div>
    </form>
  </main>
</template>
