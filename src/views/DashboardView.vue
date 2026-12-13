<script setup lang="ts">
import { computed, ref } from 'vue'
import { Calculator, Dumbbell, Info, Plus, Trophy, TrendingUp, Weight } from 'lucide-vue-next'
import DashboardHeader from '../components/DashboardHeader.vue'
import LiftRowList, { type LiftRow } from '../components/LiftRowList.vue'
import PlatePlanner from '../components/PlatePlanner.vue'
import PrForm from '../components/PrForm.vue'
import PrHelp from '../components/PrHelp.vue'
import { ago } from '../lib/liftIcons'
import { convert, fmt } from '../lib/units'
import { usePrs } from '../stores/prs'
import { useProfile } from '../stores/profile'

const store = usePrs()
const profile = useProfile()
const u = computed(() => profile.p.unit)
const plates = ref(false)
const form = ref(false)
const help = ref(false)

const last = computed<LiftRow[]>(() =>
  store.last.map((p) => ({
    key: p.id, liftId: p.liftId, name: store.liftName(p.liftId),
    main: `${fmt(convert(p.weight, p.unit, u.value), u.value)} × ${p.reps}`, sub: p.date,
  })),
)
const bests = computed<LiftRow[]>(() =>
  store.mix.map((b) => ({
    key: b.liftId, liftId: b.liftId, name: store.liftName(b.liftId),
    main: fmt(b.weight, u.value), sub: b.date, tag: b.est ? 'est.' : undefined,
  })),
)
const broken = computed<LiftRow[]>(() =>
  store.broken.map((n) => ({
    key: n.pr.id, liftId: n.pr.liftId, name: store.liftName(n.pr.liftId),
    main: fmt(n.weight, u.value), sub: `was ${n.prev}`, gain: `+${n.gain} ${u.value}`,
  })),
)
const top = computed(() => [...store.bests].sort((a, b) => b.weight - a.weight)[0])
</script>

<template>
  <DashboardHeader />
  <section class="hero">
    <p class="hero-label">Heaviest lift</p>
    <p class="hero-big num">{{ top ? fmt(top.weight, u) : '—' }}</p>
    <p class="hero-sub">{{ top ? `${store.liftName(top.liftId)} · ${ago(top.date)}` : 'Log a PR to get started' }}</p>
  </section>
  <nav class="quick" aria-label="Quick actions">
    <button @click="form = true"><span><Plus :size="22" /></span>Add PR</button>
    <button @click="plates = true"><span><Weight :size="22" /></span>Plates</button>
    <button @click="$router.push('/gym')"><span><Dumbbell :size="22" /></span>Workout</button>
    <button @click="$router.push('/calculator')"><span><Calculator :size="22" /></span>Calc</button>
  </nav>
  <section>
    <div class="stats">
      <div class="stat"><span class="ico"><Trophy :size="16" /></span><p class="hint">PRs logged</p><p class="num">{{ store.prs.length }}</p></div>
      <div class="stat"><span class="ico up"><TrendingUp :size="16" /></span><p class="hint">New PRs</p><p class="num">{{ broken.length }}</p></div>
      <div class="stat"><span class="ico"><Dumbbell :size="16" /></span><p class="hint">Lifts</p><p class="num">{{ bests.length }}</p></div>
    </div>
  </section>
  <section>
    <div class="section-head"><h2>Last lifts</h2><router-link to="/prs">See all</router-link></div>
    <LiftRowList :rows="last" empty="Log a PR to see it here" />
  </section>
  <section>
    <div class="section-head"><h2>Your bests</h2><span class="hint">daily mix</span></div>
    <LiftRowList :rows="bests" empty="Log a PR to see it here" />
  </section>
  <section>
    <div class="section-head"><h2>New PRs</h2>
      <button class="icon-btn" aria-label="What is a PR?" @click="help = true"><Info :size="22" /></button>
    </div>
    <LiftRowList :rows="broken" empty="Beat a previous best to see it here" />
  </section>

  <PlatePlanner :open="plates" :weights="[]" @close="plates = false" />
  <PrHelp :open="help" @close="help = false" />
  <PrForm :open="form" @close="form = false" />
</template>
