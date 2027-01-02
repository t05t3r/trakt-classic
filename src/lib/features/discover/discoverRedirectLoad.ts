import type { DiscoverView } from '$lib/requests/models/DiscoverPeriod.ts';
import { toLocationKeepingSearch } from '$lib/utils/url/toLocationKeepingSearch.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { type LoadEvent, redirect } from '@sveltejs/kit';

export function discoverRedirectLoad(target: DiscoverView) {
  return ({ url, untrack }: Pick<LoadEvent, 'url' | 'untrack'>): never =>
    redirect(
      307,
      toLocationKeepingSearch({
        url,
        untrack,
        toPath: () => UrlBuilder.discoverList(target),
      }),
    );
}
