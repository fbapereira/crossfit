import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
// Without keys the app keeps working local-only.
export const supabase = url && anon ? createClient(url, anon) : null

let signedIn = false

/** Pull the user's data into the local cache (uploading any local-only keys). Returns true when signed in. */
export async function hydrate(): Promise<boolean> {
  if (!supabase) return false
  const { data: s } = await supabase.auth.getSession()
  if (!s.session) return false
  signedIn = true
  const { data } = await supabase.from('kv').select('key,value')
  const remote = new Map((data ?? []).map((r) => [r.key as string, r.value]))
  remote.forEach((v, k) => localStorage.setItem('cf:' + k, JSON.stringify(v)))
  for (const k of ['profile', 'lifts', 'prs', 'gym']) {
    const raw = localStorage.getItem('cf:' + k)
    if (raw !== null && !remote.has(k)) push(k, JSON.parse(raw)) // first login: import this device's data
  }
  return true
}

// shortcut: whole-value last-write-wins per key, errors ignored (local copy stays); upgrade to row-per-record for multi-device edits.
export function push(key: string, value: unknown) {
  if (supabase && signedIn) void supabase.from('kv').upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'user_id,key' })
}

export async function signOut() {
  await supabase?.auth.signOut()
  Object.keys(localStorage).filter((k) => k.startsWith('cf:')).forEach((k) => localStorage.removeItem(k))
  location.reload()
}
