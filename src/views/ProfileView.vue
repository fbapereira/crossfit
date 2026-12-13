<script setup lang="ts">
import AvatarBadge from '../components/AvatarBadge.vue'
import { signOut, supabase } from '../lib/cloud'
import { AVATARS, avatarUri } from '../lib/avatars'
import { useProfile } from '../stores/profile'
import type { Rounding } from '../types'

const profile = useProfile()
const roundings: Rounding[] = [0, 0.5, 1, 2.5, 5]
</script>

<template>
  <header class="topbar">
    <router-link to="/" class="icon-btn" aria-label="Back">←</router-link>
    <h1>Profile</h1>
  </header>
  <div class="center"><AvatarBadge :size="72" /></div>
  <label class="field">Name <input v-model="profile.p.name" type="text" /></label>
  <div class="field">Avatar
    <div class="chips">
      <button class="chip" :class="{ on: !profile.p.avatar }" @click="profile.p.avatar = undefined">Default</button>
      <button v-for="a in AVATARS" :key="a" class="chip pick" :class="{ on: profile.p.avatar === a }"
        :aria-label="`Avatar ${a}`" @click="profile.p.avatar = a"><img :src="avatarUri(a)" alt="" width="32" height="32" /></button>
    </div>
  </div>
  <div class="field">Units
    <span class="seg">
      <button v-for="u in (['kg', 'lb'] as const)" :key="u" :class="{ on: profile.p.unit === u }" @click="profile.setUnit(u)">{{ u }}</button>
    </span>
  </div>
  <label class="field">Rounding ({{ profile.p.unit }})
    <select v-model.number="profile.p.rounding">
      <option v-for="r in roundings" :key="r" :value="r">{{ r === 0 ? 'None' : r }}</option>
    </select>
  </label>
  <button v-if="supabase" class="btn-ghost" @click="signOut">Sign out</button>
</template>
