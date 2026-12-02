import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { LIST_TTL } from '$lib/requests/_internal/LIST_TTL.ts';
import type { SearchResultResponse } from '@trakt/api';
import z from 'zod';

type OfficialListIdParams = { slug: string } & ApiParams;

// The search answers at most 50 results to one request, whatever limit it is asked for.
const SEARCH_LIMIT = 50;

const officialListIdRequest = ({ fetch, slug }: OfficialListIdParams) =>
  api({ fetch }).search.query({
    params: { type: 'list' },
    query: { query: slug.replaceAll('-', ' '), limit: SEARCH_LIMIT },
  });

// The search matches words, so only an official List with the exact slug is the one asked for.
function mapToOfficialListId(
  results: ReadonlyArray<SearchResultResponse>,
  slug: string,
): number | null {
  const match = results.find(({ list }) =>
    list?.type === 'official' && list.ids.slug === slug
  );

  return match?.list?.ids.trakt ?? null;
}

export const officialListIdQuery = defineQuery({
  key: 'officialListId',
  invalidations: [],
  dependencies: (params) => [params.slug],
  request: officialListIdRequest,
  mapper: (response, { slug }) => mapToOfficialListId(response.body, slug),
  schema: z.number().nullable(),
  ttl: LIST_TTL,
});
