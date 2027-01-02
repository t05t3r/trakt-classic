import type { ResolvedPathname } from '$app/types';
import * as m from '#lib/features/i18n/messages.ts';
import type { PersonalListRef } from '#lib/requests/models/ListRef.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import { toPersonalListRef } from '#lib/requests/toPersonalListRef.ts';
import { SIGNED_IN_ALIAS } from '#lib/utils/url/SIGNED_IN_ALIAS.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
import type { Icon } from '@tabler/icons-svelte';
import IconBookmark from '@tabler/icons-svelte/icons/bookmark';
import IconList from '@tabler/icons-svelte/icons/list';
import IconLock from '@tabler/icons-svelte/icons/lock';
import IconUsers from '@tabler/icons-svelte/icons/users';

export type ListMenuEntry = Readonly<{
  key: string;
  // Only Watchlist, which is no List, has none.
  ref?: PersonalListRef;
  name: string;
  icon: Icon;
  href: ResolvedPathname;
}>;

type ListMenuGroups<T> = Readonly<
  Record<'own' | 'collaborating', ReadonlyArray<T>>
>;

type ListEntryParams = { list: MediaListSummary; user: string; icon: Icon };

function toListEntry({ list, user, icon }: ListEntryParams): ListMenuEntry {
  const ref = toPersonalListRef(user, list.id);

  return {
    key: ref.slug,
    ref,
    name: list.name,
    icon,
    href: UrlBuilder.users(user).lists(list.slug),
  };
}

const toOwnEntry = (list: MediaListSummary) =>
  toListEntry({
    list,
    user: SIGNED_IN_ALIAS,
    icon: list.privacy === 'private' ? IconLock : IconList,
  });

// Without its owner's slug it has no page to link to, and no owner to send a write to.
const toCollaboratingEntries = (list: MediaListSummary) =>
  list.user.slug
    ? [toListEntry({ list, user: list.user.slug, icon: IconUsers })]
    : [];

export function toListMenuRows(
  { own, collaborating }: ListMenuGroups<MediaListSummary>,
): ListMenuGroups<ListMenuEntry> {
  const watchlist: ListMenuEntry = {
    key: 'watchlist',
    name: m.list_title_watchlist(),
    icon: IconBookmark,
    href: UrlBuilder.lists.watchlist(SIGNED_IN_ALIAS),
  };

  return {
    own: [watchlist, ...own.map(toOwnEntry)],
    collaborating: collaborating.flatMap(toCollaboratingEntries),
  };
}
