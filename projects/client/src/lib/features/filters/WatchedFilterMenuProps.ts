import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';

export type WatchedFilterMenuProps = {
  value: WatchedFilter | null;
  onValueChange: (value: WatchedFilter | null) => void;
  align?: 'end-when-narrow' | 'end';
  glyph?: 'outline' | 'filled';
};
