import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import { HIDE_WATCHED } from './HIDE_WATCHED.ts';
import { WATCHED } from './WATCHED.ts';

export type HideParam = Readonly<{ param: string; value: string }>;

// Each param is written, null clearing it, so the filter replaces the one before.
export function toWatchedSearch(
  filter: WatchedFilter | null,
  hide: HideParam = HIDE_WATCHED,
): Readonly<Record<string, string | null>> {
  return {
    fade: filter === 'fade' ? WATCHED : null,
    [hide.param]: filter === 'hide' ? hide.value : null,
  };
}
