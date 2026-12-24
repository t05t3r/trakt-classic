import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
import { DEFAULT_LISTS_TYPE } from './DEFAULT_LISTS_TYPE.ts';

type TermSearch = Readonly<{ query: string | null; type: string | null }>;

// Null clears a param; a term searches lists of every type, so it clears that type.
export function toTermSearch(
  term: string | Nil,
  listsType: ApiListsType = DEFAULT_LISTS_TYPE,
): TermSearch {
  const query = term?.trim() || null;

  return {
    query,
    type: query || listsType === DEFAULT_LISTS_TYPE ? null : listsType,
  };
}
