import { defineQuery } from '$lib/features/query/defineQuery.ts';
import {
  mapToPersonSummary,
  PersonFieldsSchema,
} from '$lib/requests/_internal/mapToPersonSummary.ts';
import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { PersonSummarySchema } from '$lib/requests/models/PersonSummary.ts';
import { toParsedResponse } from '$lib/requests/toParsedResponse.ts';
import { time } from '$lib/utils/timing/time.ts';

const peopleThisMonthRequest = async ({ fetch }: ApiParams) => {
  const response = await rawApiFetch({ fetch, path: '/people/this_month' });

  return toParsedResponse({
    response,
    schema: PersonFieldsSchema.array(),
  });
};

export const peopleThisMonthQuery = defineQuery({
  key: 'peopleThisMonth',
  invalidations: [],
  dependencies: [],
  request: peopleThisMonthRequest,
  mapper: (response) => response.body?.map(mapToPersonSummary) ?? [],
  schema: PersonSummarySchema.array(),
  ttl: time.hours(3),
});
