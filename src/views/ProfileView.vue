<script setup lang="ts">
import AvatarBadge from '../components/AvatarBadge.vue'
import { signOut, supabase } from '../lib/cloud'
import { AVATAR_ROWS, avatarUri } from '../lib/avatars'
import { BARS } from '../lib/plates'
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
    <button class="chip" :class="{ on: !profile.p.avatar }" @click="profile.p.avatar = undefined">Default</button>
    <div v-for="row in AVATAR_ROWS" :key="row.style" class="avatar-row">
      <button v-for="s in row.seeds" :key="s" class="avatar-pick" :class="{ on: profile.p.avatar === `${row.style}:${s}` }"
        :aria-label="`${row.style} ${s}`" @click="profile.p.avatar = `${row.style}:${s}`">
        <img :src="avatarUri(`${row.style}:${s}`)" alt="" />
      </button>
    </div>
  </div>
  <div class="field">Units
    <span class="seg">
      <button v-for="u in (['kg', 'lb'] as const)" :key="u" :class="{ on: profile.p.unit === u }" @click="profile.setUnit(u)">{{ u }}</button>
    </span>
  </div>
  <div class="field">Bar ({{ profile.p.unit }})
    <span class="seg">
      <button v-for="b in BARS[profile.p.unit]" :key="b" :class="{ on: profile.p.barWeight === b }" @click="profile.p.barWeight = b">{{ b }}</button>
    </span>
  </div>
  <label class="field">Rounding ({{ profile.p.unit }})
    <select v-model.number="profile.p.rounding">
      <option v-for="r in roundings" :key="r" :value="r">{{ r === 0 ? 'None' : r }}</option>
    </select>
  </label>
  <button v-if="supabase" class="btn-ghost" @click="signOut">Sign out</button>
</template>
