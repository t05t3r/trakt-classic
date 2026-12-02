import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';
import type { UserCoverChoice } from '$lib/sections/layout/UserCoverChoice.ts';
import type { Snippet } from 'svelte';

export type UserCoverPageProps = {
  cover: ImageUrl | Nil;
  coverChoice: UserCoverChoice;
  children: Snippet;
};
