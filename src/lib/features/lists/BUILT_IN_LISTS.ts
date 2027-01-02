import type { ResolvedPathname } from '$app/types';
import type CaptionTag from '#lib/components/badges/CaptionTag.svelte';
import * as m from '#lib/features/i18n/messages.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
import type { ComponentProps } from 'svelte';

type BuiltInList = Readonly<{
  title: () => string;
  description: () => string;
  emptyText: () => string;
  href: (slug: string) => ResolvedPathname;
  // The colour of the list's tag on its row of the lists index.
  tagColor: ComponentProps<typeof CaptionTag>['color'];
  // The list page's flags: each card's rank badge and favourite quick-icon, and the toolbar's watched share.
  hasRank: boolean;
  hasFavorite: boolean;
  hasWatchedShare: boolean;
}>;

export const BUILT_IN_LISTS = {
  watchlist: {
    title: m.list_title_watchlist,
    description: m.text_lists_description_watchlist,
    emptyText: m.text_lists_empty_watchlist,
    href: UrlBuilder.lists.watchlist,
    tagColor: 'list',
    hasRank: false,
    hasFavorite: false,
    // A played item leaves the watchlist, so its share would stay 0.
    hasWatchedShare: false,
  },
  favorites: {
    title: m.list_title_favorites,
    description: m.text_lists_description_favorites,
    emptyText: m.text_lists_empty_favorites,
    href: UrlBuilder.lists.favorites,
    tagColor: 'favorite',
    hasRank: true,
    hasFavorite: true,
    hasWatchedShare: true,
  },
} as const satisfies Record<string, BuiltInList>;
