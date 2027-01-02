import type { ReadonlyURL } from '$app/state';
import * as m from '#lib/features/i18n/messages.ts';
import { SEARCH_TYPE_LABELS } from './SEARCH_TYPE_LABELS.ts';
import type { RecentSearch } from './stores/useRecentSearches.ts';
import { type SearchLink, toSearchLink } from './toSearchLink.ts';

export type RecentLink = SearchLink & {
  label: string;
  // The type it searched, absent on Shows & Movies, the default.
  detail?: string;
  // The accessible name of the control that removes it, by the whole text of its row.
  removeLabel: string;
};

export function toRecentLink(
  { term, type }: RecentSearch,
  url: ReadonlyURL,
): RecentLink {
  const detail = type === 'media'
    ? undefined
    : m.text_search_recent_type({ type: SEARCH_TYPE_LABELS[type]() });

  return {
    ...toSearchLink({ type, query: term, url }),
    label: term,
    detail,
    removeLabel: m.button_label_remove_recent_search({
      search: detail ? `${term} ${detail}` : term,
    }),
  };
}
