import type { ResolvedPathname } from '$app/types';
import type { ProgressListFilter } from '#lib/features/lists/ProgressListFilter.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import type { Snippet } from 'svelte';
import type { ListOwnerProps } from './ListOwnerProps.ts';
import type { ListSocialStatsProps } from './ListSocialStatsProps.ts';

type SocialCounts = ListSocialStatsProps['counts'];

export type MediaListRowProps = {
  // A Built-in list has no likes or privacy of its own.
  list: Pick<MediaListSummary, 'name' | 'description' | 'type'> &
    Partial<Pick<MediaListSummary, 'privacy'>> &
    (SocialCounts | { [Key in keyof SocialCounts]?: never }) & {
      // Blank while it is undefined; null once its read failed, which draws a dash.
      count?: number | null;
      // Undefined until known.
      posters?: MediaListSummary['posters'];
      user: ListOwnerProps['user'];
    };
  // Links the name, the fan and the item count, and offers Share.
  href?: ResolvedPathname;
  // Offered once the list is known to hold items.
  progress?: ProgressListFilter;
  // Links the owner's avatar; without it the avatar renders plain.
  avatarHref?: ResolvedPathname;
  // After the row's own tags.
  tags?: Snippet;
  // Badged over the poster fan.
  rank?: number;
};
