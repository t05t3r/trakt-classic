import * as m from '#lib/features/i18n/messages.ts';
import { isListSortKey } from '#lib/features/lists/isListSortKey.ts';
import type { SortBy } from '#lib/models/SortBy.ts';

const SORT_LABELS: Readonly<Record<SortBy, () => string>> = {
  rank: m.button_text_sort_rank,
  added: m.button_text_sort_added_date,
  title: m.button_text_sort_title,
  released: m.button_text_sort_release_date,
  runtime: m.button_text_sort_runtime,
  popularity: m.button_text_sort_popularity,
  percentage: m.button_text_sort_rating,
  votes: m.button_text_sort_votes,
  my_rating: m.button_text_sort_my_rating,
};

// The API sorts a list by keys the sort menu lacks.
export function toListSortLabel(by: string): string {
  if (!isListSortKey(by)) return m.button_text_sort_list_order();

  return SORT_LABELS[by]();
}
