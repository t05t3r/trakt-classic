import type { PersonalListRef } from './models/ListRef.ts';

// By its id, never its slug, so every reader of a List's item ids shares one entry.
export function toPersonalListRef(user: string, id: number): PersonalListRef {
  return { kind: 'personal', user, slug: String(id) };
}
