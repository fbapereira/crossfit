import { createAvatar } from '@dicebear/core'
import { adventurer, avataaars, bottts, funEmoji } from '@dicebear/collection'

const STYLES = { adventurer, avataaars, bottts, funEmoji }
type Style = keyof typeof STYLES

// One row per style in the picker; the chosen "style:seed" is stored in profile.avatar.
export const AVATAR_ROWS: { style: Style; seeds: string[] }[] = (Object.keys(STYLES) as Style[]).map((style) => ({
  style, seeds: ['Felix', 'Aneka', 'Max', 'Luna', 'Zed', 'Nova'],
}))

/** `value` is "style:seed"; a bare seed (older saves, or the name) uses the adventurer style. */
export function avatarUri(value: string) {
  const [style, seed] = value.includes(':') ? (value.split(/:(.*)/s) as [string, string]) : ['adventurer', value]
  return createAvatar((STYLES[style as Style] ?? adventurer) as typeof adventurer, { seed }).toDataUri()
}
