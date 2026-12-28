import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';
import type { UserCoverChoice } from '$lib/sections/layout/UserCoverChoice.ts';
import type { Snippet } from 'svelte';

export type UserCoverPageProps = {
  cover: ImageUrl | Nil;
  coverChoice: UserCoverChoice;
  // Names the page's section for a screen reader, on a page that shows no heading for it.
  hiddenHeading?: string;
  children: Snippet;
};
