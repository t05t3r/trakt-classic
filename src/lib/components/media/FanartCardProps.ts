import type { ResolvedPathname } from '$app/types';
import type { Snippet } from 'svelte';
import type { PosterCardMedia } from './PosterCardProps.ts';

export type FanartCardMedia = Extract<
  PosterCardMedia,
  { type: 'movie' | 'show' | 'episode' }
>;

export type FanartCardProps = {
  media: FanartCardMedia;
  href: ResolvedPathname;
  droppedAt?: Date;
  // Links an episode's show name, which is plain text without it.
  showHref?: ResolvedPathname;
  image: Snippet;
  // The tag line above the titles.
  caption?: Snippet;
  badges?: Snippet;
  actions?: Snippet;
  // Set over the art; an episode's show line is then read, not seen.
  logo?: Snippet;
  // 'logo' dims the art, with a logo or without.
  variant?: 'logo';
  // An episode's show line: 'never' where the show is already known, 'phone' below 768px only.
  showLine?: 'always' | 'phone' | 'never';
};
