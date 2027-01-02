import type { ImageUrl } from '#lib/requests/models/ImageUrlSchema.ts';
import type { UserName } from '#lib/requests/models/UserName.ts';
import type { Snippet } from 'svelte';

export type UserCoverProps = {
  cover: ImageUrl | Nil;
  user:
    | {
        username: string;
        name: UserName;
        avatar: { url: ImageUrl };
      }
    | Nil;
  isPrivate?: boolean;
  // Without tabs, the cover is the tab-less one, whose name and avatar link nowhere.
  tabs?: Snippet;
  // The tab-less cover always draws its own fade.
  hasFade?: boolean;
  subtitle?: string;
};
