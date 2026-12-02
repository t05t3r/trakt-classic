import type { Pathname } from '$app/types';
import type { ListRowProps } from '$lib/components/lists/ListRowProps.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { UserProfile } from '$lib/requests/models/UserProfile.ts';

export type MediaListRowProps = {
  list:
    & Pick<MediaListSummary, 'name' | 'description' | 'posters' | 'type'>
    & {
      // Blank while it is undefined.
      count?: number;
      user: Pick<UserProfile, 'username' | 'name' | 'avatar'>;
    };
  href?: Pathname;
  // Links the owner's avatar; without it the avatar renders plain.
  avatarHref?: Pathname;
  variant?: ListRowProps['variant'];
};
