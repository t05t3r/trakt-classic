import type { SearchType } from '$lib/requests/models/SearchType.ts';
import { toWatchedSearch } from '$lib/utils/url/toWatchedSearch.ts';
import type { SearchParamWrite } from '$lib/utils/url/withSearchParams.ts';
import { isMediaSearchType } from '../isMediaSearchType.ts';

// Only the media types hold titles to fade or hide.
export function toTypeWrite(type: SearchType): SearchParamWrite {
  return {
    type: null,
    ...(isMediaSearchType(type) ? {} : toWatchedSearch(null)),
  };
}
