import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { BoxOfficePageProps } from '$lib/sections/discover/BoxOfficePageProps.ts';
import type { DiscoverPagedPageProps } from '$lib/sections/discover/DiscoverPagedPageProps.ts';
import type { RecommendationsPageProps } from '$lib/sections/discover/RecommendationsPageProps.ts';
import { error } from '@sveltejs/kit';
import type { LayoutLoad, LayoutLoadEvent } from './$types';

type View =
  | DiscoverPagedPageProps['view']
  | RecommendationsPageProps['view']
  | BoxOfficePageProps['view'];

const GROUP_ROUTE = '/(app)/(discover)';

type ListRouteId = Exclude<LayoutLoadEvent['route']['id'], typeof GROUP_ROUTE>;

type ReadRow = (params: LayoutLoadEvent['params']) => View;

// The layout's params type every child's param as optional.
function periodRow(type: MediaType, kind: 'watched' | 'favorited'): ReadRow {
  return ({ period }) => {
    if (!period) error(404);

    return { type, kind, period };
  };
}

// One row per list route, so a route with no row fails the type check.
const ROWS: Readonly<Record<ListRouteId, ReadRow>> = {
  '/(app)/(discover)/shows/trending': () => ({
    type: 'show',
    kind: 'trending',
  }),
  '/(app)/(discover)/shows/popular': () => ({ type: 'show', kind: 'popular' }),
  '/(app)/(discover)/shows/anticipated': () => ({
    type: 'show',
    kind: 'anticipated',
  }),
  '/(app)/(discover)/movies/trending': () => ({
    type: 'movie',
    kind: 'trending',
  }),
  '/(app)/(discover)/movies/popular': () => ({
    type: 'movie',
    kind: 'popular',
  }),
  '/(app)/(discover)/movies/anticipated': () => ({
    type: 'movie',
    kind: 'anticipated',
  }),
  '/(app)/(discover)/shows/recommendations': () => ({
    type: 'show',
    kind: 'recommendations',
  }),
  '/(app)/(discover)/movies/recommendations': () => ({
    type: 'movie',
    kind: 'recommendations',
  }),
  '/(app)/(discover)/shows/watched/[period=discoverPeriod]': periodRow(
    'show',
    'watched',
  ),
  '/(app)/(discover)/shows/favorited/[period=discoverPeriod]': periodRow(
    'show',
    'favorited',
  ),
  '/(app)/(discover)/movies/watched/[period=discoverPeriod]': periodRow(
    'movie',
    'watched',
  ),
  '/(app)/(discover)/movies/favorited/[period=discoverPeriod]': periodRow(
    'movie',
    'favorited',
  ),
  '/(app)/(discover)/movies/boxoffice': () => ({
    type: 'movie',
    kind: 'boxoffice',
  }),
};

// The list reads send the browser's token, so a server answer would not hydrate.
export const ssr = false;

export const load: LayoutLoad = ({ route, params }): { view: View } => {
  if (route.id === GROUP_ROUTE) error(404);

  return { view: ROWS[route.id](params) };
};
