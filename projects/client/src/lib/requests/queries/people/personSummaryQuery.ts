import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { mapToCover } from '$lib/requests/_internal/mapToCover.ts';
import { mapToPersonSummary } from '$lib/requests/_internal/mapToPersonSummary.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { type Person, PersonSchema } from '$lib/requests/models/Person.ts';
import { time } from '$lib/utils/timing/time.ts';
import { prependHttps } from '$lib/utils/url/prependHttps.ts';
import type { PersonResponse } from '@trakt/api';

type PersonSummaryParams = { slug: string } & ApiParams;

const personSummaryRequest = ({ fetch, slug }: PersonSummaryParams) =>
  api({ fetch })
    .people
    .summary({
      params: { id: slug },
      query: { extended: 'full,markdown' },
    });

function mapToSocial({ social_ids: ids }: PersonResponse): Person['social'] {
  return {
    wikipedia: ids?.wikipedia
      ? { page: ids.wikipedia, language: ids.wikipedia_language }
      : null,
    instagram: ids?.instagram,
    wikidata: ids?.wikidata,
  };
}

function mapToPerson(response: PersonResponse): Person {
  const { knownFor: _, socialMedia: __, ...summary } = mapToPersonSummary(
    response,
  );

  return {
    ...summary,
    department: response.known_for_department,
    gender: response.gender,
    birthplace: response.birthplace,
    homepage: prependHttps(response.homepage),
    tmdbId: response.ids.tmdb,
    fanart: mapToCover(response.images),
    social: mapToSocial(response),
  };
}

export const personSummaryQuery = defineQuery({
  key: 'personSummary',
  invalidations: [],
  dependencies: (params) => [params.slug],
  request: personSummaryRequest,
  mapper: (response) => mapToPerson(response.body),
  schema: PersonSchema,
  ttl: time.hours(12),
});
