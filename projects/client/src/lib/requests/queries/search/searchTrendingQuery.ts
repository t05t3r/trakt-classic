import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import type { LimitParams } from '$lib/requests/models/LimitParams.ts';
import type { MediaSearchType } from '$lib/requests/models/SearchType.ts';
import { time } from '$lib/utils/timing/time.ts';
import {
  mapToMediaSearchHit,
  MediaSearchHitSchema,
} from './searchMediaQuery.ts';

type SearchTrendingParams =
  & { type: MediaSearchType }
  & LimitParams
  & ApiParams;

type TrendingApiType = Exclude<MediaSearchType, 'media'>;

const API_TYPES: Readonly<
  Record<MediaSearchType, ReadonlyArray<TrendingApiType>>
> = {
  media: ['shows', 'movies'],
  shows: ['shows'],
  movies: ['movies'],
};

const searchTrendingRequest = ({ fetch, type, limit }: SearchTrendingParams) =>
  Promise.all(
    API_TYPES[type].map((apiType) =>
      api({ fetch }).search.trending({
        params: { type: apiType },
        query: { extended: 'full,images', page: 1, limit },
      })
    ),
  );

export const searchTrendingQuery = defineQuery({
  key: 'searchTrending',
  invalidations: [],
  dependencies: (params) => [params.type, params.limit],
  request: searchTrendingRequest,
  mapper: (responses, { limit }) =>
    responses
      .flatMap(({ body }) => body)
      .toSorted((a, b) => b.count - a.count)
      .map(mapToMediaSearchHit)
      .filter((hit) => hit !== undefined)
      .slice(0, limit),
  schema: MediaSearchHitSchema.array(),
  ttl: time.hours(3),
});
