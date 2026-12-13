<script setup lang="ts">
import { computed, ref } from 'vue'
import { Calculator, Dumbbell, Info, Plus, Settings, Trophy, TrendingUp, Weight } from 'lucide-vue-next'
import DashboardHeader from '../components/DashboardHeader.vue'
import LiftRowList, { type LiftRow } from '../components/LiftRowList.vue'
import PlatePlanner from '../components/PlatePlanner.vue'
import PrForm from '../components/PrForm.vue'
import Sheet from '../components/Sheet.vue'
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
const picking = ref(false)
const tracked = computed(() => profile.p.heroLift && store.lifts.some((l) => l.id === profile.p.heroLift) ? profile.p.heroLift : undefined)
const top = computed(() => (tracked.value ? store.bestFor(tracked.value) : [...store.bests].sort((a, b) => b.weight - a.weight)[0]))
const choose = (id?: string) => ((profile.p.heroLift = id), (picking.value = false))
// weights of the top lift over time, for the hero sparkline
const trend = computed(() =>
  top.value
    ? store.prs.filter((p) => p.liftId === top.value!.liftId).sort((a, b) => a.date.localeCompare(b.date))
        .map((p) => convert(p.weight, p.unit, u.value))
    : [],
)
const spark = computed(() => {
  const t = trend.value
  if (t.length < 2) return ''
  const lo = Math.min(...t), span = Math.max(...t) - lo || 1
  return t.map((w, i) => `${(i / (t.length - 1)) * 120},${34 - ((w - lo) / span) * 30}`).join(' ')
})
const change = computed(() => trend.value.length > 1 ? Math.round((trend.value.at(-1)! - trend.value[0]!) * 100) / 100 : 0)
</script>

<template>
  <DashboardHeader />
  <section class="hero">
    <button class="hero-cog" aria-label="Choose the lift to track" @click="picking = true"><Settings :size="20" /></button>
    <p class="hero-label">{{ tracked ? 'Tracking' : 'Heaviest lift' }}</p>
    <p class="hero-big num">{{ top ? fmt(top.weight, u) : '—' }}</p>
    <p class="hero-sub">{{ top ? `${store.liftName(top.liftId)} · ${ago(top.date)}` : tracked ? `${store.liftName(tracked)} · no PR yet` : 'Log a PR to get started' }}</p>
    <div v-if="spark" class="spark">
      <svg viewBox="0 0 120 38" aria-hidden="true"><polyline :points="spark" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
      <span class="num">{{ change > 0 ? '+' : '' }}{{ change }} {{ u }}</span>
    </div>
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
  <Sheet :open="picking" title="Lift to track" @close="picking = false">
    <ul class="rows">
      <li><button class="row pick-row" :class="{ on: !tracked }" @click="choose()">Heaviest lift (automatic)</button></li>
      <li v-for="l in store.lifts" :key="l.id">
        <button class="row pick-row" :class="{ on: tracked === l.id }" @click="choose(l.id)">{{ l.name }}</button>
      </li>
    </ul>
  </Sheet>
  <PrHelp :open="help" @close="help = false" />
  <PrForm :open="form" @close="form = false" />
</template>
