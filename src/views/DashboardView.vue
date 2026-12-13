<script setup lang="ts">
import { computed, ref } from 'vue'
import { Info } from 'lucide-vue-next'
import DashboardHeader from '../components/DashboardHeader.vue'
import LiftRowList, { type LiftRow } from '../components/LiftRowList.vue'
import PlatePlanner from '../components/PlatePlanner.vue'
import PrForm from '../components/PrForm.vue'
import PrHelp from '../components/PrHelp.vue'
import { convert, fmt } from '../lib/units'
import { usePrs } from '../stores/prs'
import { useProfile } from '../stores/profile'

const store = usePrs()
const profile = useProfile()
const u = computed(() => profile.p.unit)
const menu = ref(false)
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
const pick = (fn: () => void) => ((menu.value = false), fn())
</script>

<template>
  <DashboardHeader />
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

  <div v-if="menu" class="fab-scrim" @click="menu = false" />
  <div class="fab-wrap">
    <div v-if="menu" class="fab-menu">
      <button @click="pick(() => (plates = true))">Plate helper</button>
      <button @click="pick(() => $router.push('/workout'))">Start workout</button>
      <button @click="pick(() => (form = true))">Add PR</button>
    </div>
    <button class="fab" :aria-expanded="menu" aria-label="Quick actions" @click="menu = !menu">{{ menu ? '×' : '+' }}</button>
  </div>
  <PlatePlanner :open="plates" :weights="[]" @close="plates = false" />
  <PrHelp :open="help" @close="help = false" />
  <PrForm :open="form" @close="form = false" />
</template>
