import { type ApiParams, rawApiFetch } from '#lib/requests/api.ts';
import { toParsedResponse } from '#lib/requests/toParsedResponse.ts';
import { PeopleFieldsSchema } from './mapToMediaCrew.ts';
import { type ShowPathParams, toShowPath } from './toShowPath.ts';

type FetchPeopleWithGuestStarsParams =
  & ShowPathParams
  & Pick<ApiParams, 'fetch'>;

// The SDK's season route doesn't take `guest_stars`, though the API answers it.
export async function fetchPeopleWithGuestStars(
  { fetch, ...title }: FetchPeopleWithGuestStarsParams,
) {
  const response = await rawApiFetch({
    fetch,
    path: `${toShowPath(title)}/people?extended=images,guest_stars`,
  });

  return toParsedResponse({ response, schema: PeopleFieldsSchema });
}
