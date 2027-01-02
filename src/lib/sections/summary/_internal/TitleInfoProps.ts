import type { ResolvedPathname } from '$app/types';
import type { RatingStoreProps } from '#lib/features/media-actions/stores/useRating.ts';
import type { ImageUrl } from '#lib/requests/models/ImageUrlSchema.ts';
import type { SummaryInfoProps } from '#lib/sections/summary/SummaryInfoProps.ts';

export type SummaryPoster = {
  src: ImageUrl;
  href?: ResolvedPathname;
  title: string;
  ratingTarget?: RatingStoreProps;
};

export type ExternalLink = {
  key: 'official' | 'imdb' | 'tmdb';
  label: string;
  href: string;
};

export type TitleInfoProps = Omit<SummaryInfoProps, 'art' | 'aside'> & {
  poster: SummaryPoster;
  links: ReadonlyArray<ExternalLink>;
};
