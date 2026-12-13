import { push } from './cloud'

// Swap this object for a backend-backed one later.
export interface Storage {
  get<T>(key: string, fallback: T): T
  set(key: string, value: unknown): void
}

export const storage: Storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem('cf:' + key)
      return raw === null ? fallback : JSON.parse(raw)
    } catch {
      return fallback
    }
  },
  set(key, value) {
    localStorage.setItem('cf:' + key, JSON.stringify(value))
    push(key, value)
  },
}
