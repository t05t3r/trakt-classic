import type { ResolvedPathname } from '$app/types';
import type { SegmentBarProps } from '#lib/components/link/SegmentBarProps.ts';
import type { ImageUrl } from '#lib/requests/models/ImageUrlSchema.ts';
import type { Snippet } from 'svelte';
import type { HeroTagProps } from './HeroTagProps.ts';

export type SummaryHeroProps = {
  backdrop: ImageUrl | Nil;
  title: string;
  // The title's own page, which the title links to from a page of its own.
  titleHref?: ResolvedPathname;
  sxe?: string;
  year: number | Nil;
  certification?: string | Nil;
  // The page shown, ahead of the crumbs, on a page under the title's own.
  current?: string;
  currentAs?: SegmentBarProps['currentAs'];
  crumbs?: SegmentBarProps['links'];
  // Last in the breadcrumb bar, and in a bar of its own above it on phones.
  tag?: HeroTagProps;
  poster?: Snippet;
  ratings?: Snippet;
  neighbours?: Snippet;
};
