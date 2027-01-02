import type { RatingStoreProps } from '#lib/features/media-actions/stores/useRating.ts';
import type { PlayGate } from '#lib/features/media-actions/toPlayGate.ts';
import type { Snippet } from 'svelte';

// `preview` is a heart under the pointer or keyboard focus; `unrate` previews the
// current rating's heart, whose pick removes the rating.
export type ShownRating = {
  value: number;
  label: string;
  kind: 'stored' | 'preview' | 'unrate';
};

export type RatingPopoverProps = {
  target: RatingStoreProps;
  label: string;
  side?: 'top' | 'bottom';
  hasPlay: boolean | undefined;
  // Spread `props`, which already apply `gate`, on the slot's own button; `shown` is null while unrated
  // and nothing is previewed. `isOpen` lets a caller drop what only a closed trigger shows.
  trigger: Snippet<
    [
      {
        props: Record<string, unknown>;
        shown: ShownRating | null;
        isOpen: boolean;
        gate: PlayGate;
      },
    ]
  >;
};
