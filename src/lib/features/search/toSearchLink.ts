import type { ReadonlyURL } from '$app/state';
import type { ResolvedPathname } from '$app/types';
import type { SearchType } from '#lib/requests/models/SearchType.ts';
import type { ApiListsType } from '#lib/requests/models/TitleListsType.ts';
import { toHrefKeepingSearch } from '#lib/utils/url/toHrefKeepingSearch.ts';
import { toPageSearch } from '#lib/utils/url/toPageSearch.ts';
import { toTermSearch } from '#lib/utils/url/toTermSearch.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
import { toSearchPathType } from './_internal/toSearchPathType.ts';
import { toTypeWrite } from './_internal/toTypeWrite.ts';

type ToSearchLinkParams = {
  type: SearchType;
  // All lists when omitted.
  listsType?: ApiListsType;
  query: string;
  // The first page when omitted.
  page?: number;
  // The page the link stands on.
  url: ReadonlyURL;
};

export type SearchLink = {
  href: ResolvedPathname;
  replaceState: boolean;
};

// A search page's params carry over, such as its fade; any other page's are its own.
export function toSearchLink({
  type,
  listsType,
  query,
  page,
  url,
}: ToSearchLinkParams): SearchLink {
  const path = UrlBuilder.search({ type });
  const href = toHrefKeepingSearch({
    url: toSearchPathType(url.pathname) ? url : new URL(path, url.href),
    path,
    params: {
      ...toTypeWrite(type),
      ...toTermSearch(query, listsType),
      ...toPageSearch(page),
    },
  });

  return { href, replaceState: url.pathname === path };
}
