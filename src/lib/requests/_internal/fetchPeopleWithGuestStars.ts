import { type ApiParams, rawApiFetch } from '#lib/requests/api.ts';
import { toParsedResponse } from '#lib/requests/toParsedResponse.ts';
import { crewResponseSchema, peopleResponseSchema } from '@trakt/api';
import { z } from 'zod';
import { type ShowPathParams, toShowPath } from './toShowPath.ts';

type FetchPeopleWithGuestStarsParams =
  & ShowPathParams
  & Pick<ApiParams, 'fetch'>;

// Any crew key, since the SDK rejects an answer with a Department it does not name.
const PeopleResponseSchema = peopleResponseSchema.extend({
  crew: z.record(z.string(), z.array(crewResponseSchema)).nullish(),
});

// The SDK's season route doesn't take `guest_stars`, though the API answers it.
export async function fetchPeopleWithGuestStars(
  { fetch, ...title }: FetchPeopleWithGuestStarsParams,
) {
  const response = await rawApiFetch({
    fetch,
    path: `${toShowPath(title)}/people?extended=images,guest_stars`,
  });

  return toParsedResponse({ response, schema: PeopleResponseSchema });
}
