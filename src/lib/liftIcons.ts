import { Anvil, ArrowBigUp, ArrowDownToLine, ArrowUpFromLine, ChevronsDown, Crown, Dumbbell, Flame, Medal, Mountain, Rocket, Swords, Target, Zap } from 'lucide-vue-next'

const KNOWN: Record<string, unknown> = {
  'back squat': ArrowDownToLine, 'front squat': ChevronsDown, deadlift: ArrowUpFromLine, clean: Zap,
  snatch: Rocket, 'clean & jerk': Flame, 'shoulder press': ArrowBigUp, 'bench press': Anvil,
}
const POOL = [Mountain, Target, Swords, Medal, Crown, Dumbbell]

/** Fixed icon for the standard lifts; custom lifts get a stable one picked from their name. */
export function liftIcon(name: string) {
  const k = name.trim().toLowerCase()
  if (KNOWN[k]) return KNOWN[k] as typeof Dumbbell
  return POOL[[...k].reduce((a, c) => a + c.charCodeAt(0), 0) % POOL.length]!
}

/** "Today", "Yesterday", "3 days ago" for an ISO date. */
export function ago(date: string, today = new Date()) {
  const [y, m, d] = date.split('-').map(Number)
  const days = Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() - new Date(y!, m! - 1, d).getTime()) / 864e5)
  return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : `${days} days ago`
}
