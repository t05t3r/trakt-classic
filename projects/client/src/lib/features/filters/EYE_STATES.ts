import type { WatchedFilter } from './stores/useWatchedFilter.ts';

// In the menu's order, each named as the URL names it.
export const EYE_STATES = [
  'watched',
  'watching',
  'unwatched',
  'dropped',
  'watchlisted',
  'unwatchlisted',
  'rated',
  'unrated',
  'released',
  'unreleased',
  'noreleasedate',
] as const;

export type EyeState = (typeof EYE_STATES)[number];

// A state that is off has no key, so two sets compare by value.
export type EyeStates = Readonly<Partial<Record<EyeState, WatchedFilter>>>;
