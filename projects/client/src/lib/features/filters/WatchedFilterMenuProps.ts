import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';

export type WatchedFilterMenuProps = {
  value: WatchedFilter | null;
  onValueChange: (value: WatchedFilter | null) => void;
  glyph?: 'outline' | 'filled';
};
