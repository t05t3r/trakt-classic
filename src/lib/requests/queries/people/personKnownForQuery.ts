import { defineQuery } from '#lib/features/query/defineQuery.ts';
import {
  mapToTargetId,
  type TargetItem,
  TargetItemSchema,
} from '#lib/requests/_internal/mapToTargetId.ts';
import { type ApiParams, rawApiFetch } from '#lib/requests/api.ts';
import { toParsedResponse } from '#lib/requests/toParsedResponse.ts';
import { toTitleKey } from '#lib/requests/toTitleKey.ts';
import { time } from '#lib/utils/timing/time.ts';
import { z } from 'zod';

type PersonKnownForParams = { slug: string } & ApiParams;

const personKnownForRequest = async (
  { fetch, slug }: PersonKnownForParams,
) => {
  const response = await rawApiFetch({
    fetch,
    path: `/people/${slug}/known_for`,
  });

  return toParsedResponse({ response, schema: TargetItemSchema.array() });
};

function mapToTitleKey(item: TargetItem): string {
  return toTitleKey(mapToTargetId(item));
}

// A 204, a person known for no title, reads as null without reaching the mapper.
export const personKnownForQuery = defineQuery({
  key: 'personKnownFor',
  invalidations: [],
  dependencies: (params) => [params.slug],
  request: personKnownForRequest,
  mapper: (response) => response.body?.map(mapToTitleKey) ?? [],
  schema: z.string().array().nullable(),
  ttl: time.hours(12),
});
