import type { Pathname } from '$app/types';
import type { SearchType } from '$lib/requests/models/SearchType.ts';
import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
import { toTermSearch } from '$lib/utils/url/toTermSearch.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { withSearchParams } from '$lib/utils/url/withSearchParams.ts';
import { toSearchPathType } from './_internal/toSearchPathType.ts';
import { toTypeWrite } from './_internal/toTypeWrite.ts';

type ToSearchLinkParams = {
  type: SearchType;
  // All lists when omitted.
  listsType?: ApiListsType;
  query: string;
  // The page the link stands on.
  url: URL;
};

export type SearchLink = {
  href: Pathname;
  replaceState: boolean;
};

// A search page's params carry over, such as its fade; any other page's are its own.
export function toSearchLink(
  { type, listsType, query, url }: ToSearchLinkParams,
): SearchLink {
  const path = UrlBuilder.search({ type });
  const { search } = withSearchParams({
    url: toSearchPathType(url.pathname) ? url : new URL(path, url),
    params: {
      ...toTypeWrite(type),
      ...toTermSearch(query, listsType),
      page: null,
    },
  });

  return { href: `${path}${search}`, replaceState: url.pathname === path };
}
