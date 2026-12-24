import * as m from '$lib/features/i18n/messages.ts';
import type { SearchType } from '$lib/requests/models/SearchType.ts';

export const SEARCH_TYPE_LABELS: Readonly<Record<SearchType, () => string>> = {
  media: m.text_calendar_tab_shows_movies,
  shows: m.button_text_shows,
  movies: m.button_text_movies,
  people: m.text_search_type_people,
  lists: m.text_search_type_lists,
};
