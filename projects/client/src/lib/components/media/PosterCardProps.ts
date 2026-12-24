import type { Pathname } from '$app/types';
import type { Snippet } from 'svelte';

export type PosterCardMedia =
  | { type: 'movie'; title: string; year?: number }
  | { type: 'show'; title: string; year?: number }
  | { type: 'season'; show: string; showYear?: number; number: number }
  | {
    type: 'episode';
    show: string;
    showYear?: number;
    season: number;
    number: number;
    title: string;
  }
  | { type: 'person'; name: string };

// Each snippet clips its own overflow: the heading around it clips nothing.
export type PosterCardSubtitles =
  | { showHref?: never; showLead?: never; subtitle?: Snippet; lines?: never }
  | {
    showHref?: never;
    showLead?: never;
    subtitle?: never;
    lines?:
      | readonly [Snippet | undefined]
      | readonly [Snippet | undefined, Snippet | undefined];
  }
  // The show line, on a season or episode card, leaves room for one more.
  | {
    showHref?: Pathname;
    showLead?: Snippet;
    subtitle?: never;
    lines?: readonly [Snippet | undefined];
  };

export type PosterCardProps =
  & {
    media: PosterCardMedia;
    href: Pathname;
    droppedAt?: Date;
    image: Snippet;
    // A last dimmer line in the card's tooltip.
    tooltipLine?: string;
    // Centred over the poster's top edge, outside the poster link.
    rank?: Snippet;
    actions?: Snippet;
    badges?: Snippet;
    progress?: Snippet;
    // Tags under the title, each with the gap a CaptionTag leaves after it.
    chips?: Snippet;
  }
  & PosterCardSubtitles;
