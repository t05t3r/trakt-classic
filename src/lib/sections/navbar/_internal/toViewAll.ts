import type { ReadonlyURL } from '$app/state';
import * as m from '#lib/features/i18n/messages.ts';
import { SEARCH_TYPE_LABELS } from '#lib/features/search/SEARCH_TYPE_LABELS.ts';
import type {
  SuggestionsSection,
  SuggestionsValues,
} from '#lib/features/search/stores/useSearchSuggestions.ts';
import { toSearchLink } from '#lib/features/search/toSearchLink.ts';
import { countText } from '#lib/utils/formatting/number/countText.ts';
import type { SearchPanelViewAll } from './SearchPanelSectionProps.ts';

const COUNT_CAP = 50;

type ToViewAllParams = {
  section: Pick<SuggestionsSection, 'source' | 'count'>;
  // The values of the reading that holds the section.
  values: SuggestionsValues;
  // The page the link stands on.
  url: ReadonlyURL;
};

// The link under a section to the page of all it holds, or none where no page lists it.
export function toViewAll({
  section: { source, count },
  values: { type, term },
  url,
}: ToViewAllParams): SearchPanelViewAll | undefined {
  const key = `view-all:${source}`;

  if (source === 'personal' || source === 'official') {
    return {
      ...toSearchLink({ type: 'lists', listsType: source, query: '', url }),
      key,
      label:
        source === 'personal'
          ? m.text_search_panel_view_all_lists()
          : m.text_search_panel_view_all_official_lists(),
    };
  }

  // The results alone have a count.
  if (count === undefined) return undefined;

  const { figure, word } = countText.parts({ count, unit: 'results' });

  return {
    ...toSearchLink({ type, query: term, url }),
    key,
    label: m.text_search_panel_view_all({
      count:
        count > COUNT_CAP ? m.text_search_panel_count_capped({ limit: `${COUNT_CAP}` }) : figure,
      unit: word,
    }),
    detail: m.text_search_recent_type({ type: SEARCH_TYPE_LABELS[type]() }),
  };
}
