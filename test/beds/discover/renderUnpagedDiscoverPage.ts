import type { ResolvedPathname } from '$app/types';
import type { DiscoverView } from '$lib/requests/models/DiscoverPeriod.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import type { JsonBodyType } from 'msw';
import type { Component } from 'svelte';

export type UnpagedDiscoverPage<V extends DiscoverView> = {
  component: Component<{ view: V }>;
  view: V;
  path: ResolvedPathname;
  url: string;
};

type UnpagedDiscoverRender = {
  body: JsonBodyType;
  search?: `?${string}` | '';
};

// Opens the page under `search`, answering every read of its list with `body`.
export function renderUnpagedDiscoverPage<V extends DiscoverView>(
  { component, view, path, url }: UnpagedDiscoverPage<V>,
  { body, search = '' }: UnpagedDiscoverRender,
) {
  followNavigations(path, search);
  const searches = recordSearches(url, body);

  return {
    ...renderComponent(component, {
      props: { view },
      factory: () => useWaitForLateRequests(),
    }),
    searches,
  };
}
