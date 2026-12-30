import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { PersonCreditsSchema } from '$lib/requests/models/PersonCredits.ts';
import { time } from '$lib/utils/timing/time.ts';
import { mapToPersonCredits } from './personMovieCreditsQuery.ts';

type PersonShowCreditsParams = { slug: string } & ApiParams;

const personShowCreditsRequest = (
  { fetch, slug }: PersonShowCreditsParams,
) =>
  api({ fetch })
    .people
    .shows({
      params: { id: slug },
      query: { extended: 'full' },
    });

export const personShowCreditsQuery = defineQuery({
  key: 'personShowCredits',
  invalidations: [],
  dependencies: (params) => [params.slug],
  request: personShowCreditsRequest,
  mapper: (response) => mapToPersonCredits(response.body),
  schema: PersonCreditsSchema,
  ttl: time.hours(12),
});
