import type { MediaSearchType, SearchType } from '#lib/requests/models/SearchType.ts';
import type { ApiListsType } from '#lib/requests/models/TitleListsType.ts';
import { isMediaSearchType } from './isMediaSearchType.ts';
import { toReadTerm } from './toReadTerm.ts';

type TermValues = { term: string; popular?: undefined };

type PopularValues = { popular: ApiListsType; term?: undefined };

export type SearchResultsValues = Readonly<
  { page: number } & (
    | ({ kind: 'media'; type: MediaSearchType } & TermValues)
    | ({ kind: 'people' } & TermValues)
    | ({ kind: 'lists' } & (TermValues | PopularValues))
  )
>;

type ToResultsValuesParams = {
  type: SearchType;
  query: string;
  listsType: ApiListsType;
  page: number;
};

// What the page reads, or undefined where it shows its prompt.
export function toResultsValues({
  type,
  query,
  listsType,
  page,
}: ToResultsValuesParams): SearchResultsValues | undefined {
  const term = toReadTerm(query);

  if (type === 'lists' && query === '') {
    return { kind: type, popular: listsType, page };
  }
  if (!term) return undefined;
  if (isMediaSearchType(type)) return { kind: 'media', type, term, page };

  return { kind: type, term, page };
}
