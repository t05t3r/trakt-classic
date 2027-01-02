import { toListDefaultSort } from '$lib/features/lists/toListDefaultSort.ts';
import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { mapToListItems } from '$lib/requests/_internal/mapToListItems.ts';
import { toSortDirection } from '$lib/requests/_internal/toSortDirection.ts';
import { WATCHLIST_INVALIDATIONS } from '$lib/requests/_internal/WATCHLIST_INVALIDATIONS.ts';
import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { ListItemSchema } from '$lib/requests/models/ListItem.ts';
import { SortDirectionSchema } from '$lib/requests/models/SortDirection.ts';
import { toPaginatedMeta } from '$lib/requests/models/toPaginatedMeta.ts';
import { toParsedResponse } from '$lib/requests/toParsedResponse.ts';
import { time } from '$lib/utils/timing/time.ts';
import { buildParamString } from '$lib/utils/url/buildParamString.ts';
import { z } from 'zod';

// Enough for three rows of six; the section never asks for a second page.
const WATCHLIST_PREVIEW_LIMIT = 18;

// The viewer's own order comes only from the path with no sort, which the SDK has no contract for.
const watchlistPreviewRequest = async ({ fetch }: ApiParams) => {
  const params = buildParamString({
    extended: 'full,images',
    limit: WATCHLIST_PREVIEW_LIMIT,
    page: 1,
  });
  const response = await rawApiFetch({
    fetch,
    path: `/sync/watchlist${params}`,
  });

  // The mapper parses the rows.
  return toParsedResponse({ response, schema: z.unknown() });
};

const toOrder = (headers: Headers) =>
  toListDefaultSort({
    sortBy: headers.get('x-sort-by') ?? '',
    sortHow: toSortDirection(headers.get('x-sort-how')),
  });

export const watchlistPreviewQuery = defineQuery({
  key: 'watchlistPreview',
  invalidations: WATCHLIST_INVALIDATIONS,
  dependencies: [],
  request: watchlistPreviewRequest,
  mapper: (response) => ({
    entries: mapToListItems(response.body),
    itemCount: toPaginatedMeta(extractPageMeta(response.headers))?.itemCount,
    order: toOrder(response.headers),
  }),
  schema: z.object({
    entries: ListItemSchema.array(),
    itemCount: z.number().optional(),
    order: z.object({ by: z.string(), how: SortDirectionSchema }),
  }),
  ttl: time.hours(3),
});
