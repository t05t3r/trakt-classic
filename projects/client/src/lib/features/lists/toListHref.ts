import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

// A personal list's page needs its owner's slug, which the API may omit.
export function toListHref(list: MediaListSummary) {
  if (list.type === 'official') return UrlBuilder.lists.official(list.id);
  if (!list.user.slug) return undefined;

  return UrlBuilder.users(list.user.slug).lists(list.slug);
}
