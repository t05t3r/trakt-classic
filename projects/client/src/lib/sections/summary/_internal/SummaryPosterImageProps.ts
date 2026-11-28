import type LazyImage from '$lib/features/image/components/LazyImage.svelte';
import type { SummaryPoster } from '$lib/sections/summary/SummaryInfoProps.ts';
import type { ComponentProps } from 'svelte';

export type SummaryPosterImageProps = SummaryPoster & {
  class?: string;
  loading: ComponentProps<typeof LazyImage>['loading'];
};
