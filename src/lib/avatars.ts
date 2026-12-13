import { createAvatar } from '@dicebear/core'
import { adventurer } from '@dicebear/collection'

// Seeds the user can pick from; the chosen seed is stored in profile.avatar.
export const AVATARS = ['Felix', 'Aneka', 'Max', 'Luna', 'Zed', 'Nova']

export const avatarUri = (seed: string) => createAvatar(adventurer, { seed }).toDataUri()
