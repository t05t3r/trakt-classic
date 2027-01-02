import type LazyImage from '#lib/features/image/components/LazyImage.svelte';
import type UserRatingCorner from '#lib/features/media-card/components/UserRatingCorner.svelte';
import type { ComponentProps } from 'svelte';
import type { SummaryPoster } from './TitleInfoProps.ts';

export type SummaryPosterImageProps = SummaryPoster & {
  class?: string;
  loading: ComponentProps<typeof LazyImage>['loading'];
  ratingSize?: ComponentProps<typeof UserRatingCorner>['size'];
};
