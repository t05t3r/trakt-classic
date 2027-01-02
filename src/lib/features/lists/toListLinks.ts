import type { ResolvedPathname } from '$app/types';
import type { ProgressListFilter } from '#lib/features/lists/ProgressListFilter.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import { toPersonalListRef } from '#lib/requests/toPersonalListRef.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';

export type ListLinks = Readonly<{
  href: ResolvedPathname;
  progress: ProgressListFilter;
}>;

// A personal list's links need its owner's slug, which the API may omit.
export function toListLinks(list: MediaListSummary): ListLinks | undefined {
  if (list.type === 'official') {
    return {
      href: UrlBuilder.lists.official(list.id),
      progress: { kind: 'official', id: list.id },
    };
  }
  if (!list.user.slug) return undefined;

  return {
    href: UrlBuilder.users(list.user.slug).lists(list.slug),
    progress: toPersonalListRef(list.user.slug, list.id),
  };
}
