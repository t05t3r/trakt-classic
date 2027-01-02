import { mergeMembers } from '#lib/features/people/mergeMembers.ts';
import { defineQuery } from '#lib/features/query/defineQuery.ts';
import { mapToMovieEntry } from '#lib/requests/_internal/mapToMovieEntry.ts';
import { mapToShowEntry } from '#lib/requests/_internal/mapToShowEntry.ts';
import { api, type ApiParams } from '#lib/requests/api.ts';
import {
  type PersonCredit,
  type PersonCredits,
  PersonCreditsSchema,
} from '#lib/requests/models/PersonCredits.ts';
import { time } from '#lib/utils/timing/time.ts';
import type {
  MovieResponse,
  PeopleMovieCreditsResponse,
  PeopleShowCreditsResponse,
  ShowResponse,
} from '@trakt/api';

type PersonCreditsResponse =
  | PeopleMovieCreditsResponse
  | PeopleShowCreditsResponse;

// What a credit of either answer, cast or crew, can hold.
type CreditResponse =
  & ({ movie: MovieResponse } | { show: ShowResponse })
  & {
    characters?: string[];
    jobs?: string[];
    episode_count?: number | Nil;
  };

type PersonMovieCreditsParams = { slug: string } & ApiParams;

function mapToPersonCredit(response: CreditResponse): PersonCredit {
  const media = 'movie' in response
    ? mapToMovieEntry(response.movie)
    : mapToShowEntry(response.show);

  return {
    key: media.key,
    media,
    characters: response.characters ?? [],
    jobs: response.jobs ?? [],
    // A show with nothing aired sends 0, which counts as none.
    ...(response.episode_count ? { episodeCount: response.episode_count } : {}),
  };
}

export function mapToPersonCredits(
  { cast, crew }: PersonCreditsResponse,
): PersonCredits {
  return {
    cast: mergeMembers('characters', (cast ?? []).map(mapToPersonCredit)),
    crew: Object.fromEntries(
      Object.entries(crew ?? {})
        .map(([department, rows]) => [department, rows.map(mapToPersonCredit)]),
    ),
  };
}

const personMovieCreditsRequest = (
  { fetch, slug }: PersonMovieCreditsParams,
) =>
  api({ fetch })
    .people
    .movies({
      params: { id: slug },
      query: { extended: 'full' },
    });

export const personMovieCreditsQuery = defineQuery({
  key: 'personMovieCredits',
  invalidations: [],
  dependencies: (params) => [params.slug],
  request: personMovieCreditsRequest,
  mapper: (response) => mapToPersonCredits(response.body),
  schema: PersonCreditsSchema,
  ttl: time.hours(12),
});
