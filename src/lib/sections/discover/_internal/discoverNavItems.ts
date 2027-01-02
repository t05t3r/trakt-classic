import type { ReadonlyURL } from '$app/state';
import { DEFAULT_DISCOVER_PERIOD } from '#lib/features/discover/DEFAULT_DISCOVER_PERIOD.ts';
import * as m from '#lib/features/i18n/messages.ts';
import type { DiscoverView } from '#lib/requests/models/DiscoverPeriod.ts';
import type { SidenavNavItem } from '#lib/sections/sidenav/SidenavNavProps.ts';
import { toHrefKeepingSearch } from '#lib/utils/url/toHrefKeepingSearch.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';

type DiscoverNavParams = {
  view: DiscoverView;
  // The page the links stand on.
  url: ReadonlyURL;
};

type DiscoverNavRow = {
  label: () => string;
  // Undefined where the list has no page for the view's type.
  linkFor: (view: DiscoverView) => DiscoverView | undefined;
};

function periodLink(kind: 'watched' | 'favorited'): DiscoverNavRow['linkFor'] {
  return (view) => ({
    type: view.type,
    kind,
    period: 'period' in view ? view.period : DEFAULT_DISCOVER_PERIOD,
  });
}

const ROWS: ReadonlyArray<DiscoverNavRow> = [
  {
    label: m.text_discover_nav_trending,
    linkFor: ({ type }) => ({ type, kind: 'trending' }),
  },
  {
    label: m.text_discover_nav_recommendations,
    linkFor: ({ type }) => ({ type, kind: 'recommendations' }),
  },
  {
    label: m.text_discover_nav_anticipated,
    linkFor: ({ type }) => ({ type, kind: 'anticipated' }),
  },
  {
    label: m.text_discover_nav_popular,
    linkFor: ({ type }) => ({ type, kind: 'popular' }),
  },
  { label: m.text_discover_nav_favorited, linkFor: periodLink('favorited') },
  { label: m.text_discover_nav_watched, linkFor: periodLink('watched') },
  {
    label: m.text_discover_nav_box_office,
    linkFor: ({ type }) => (type === 'movie' ? { type, kind: 'boxoffice' } : undefined),
  },
];

export function discoverNavItems({ view, url }: DiscoverNavParams): ReadonlyArray<SidenavNavItem> {
  return ROWS.flatMap(({ label, linkFor }) => {
    const link = linkFor(view);
    if (!link) return [];

    return [
      {
        label: label(),
        href: toHrefKeepingSearch({
          url,
          path: UrlBuilder.discoverList(link),
          params: { page: null },
        }),
        selected: link.kind === view.kind,
      },
    ];
  });
}
