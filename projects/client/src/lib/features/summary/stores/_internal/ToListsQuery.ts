import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { Paginatable } from '$lib/requests/models/Paginatable.ts';
import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
import type { Observable } from 'rxjs';

type ListsRead = { type: ApiListsType; limit?: number };

// Builds the query of a title's lists that a read names.
export type ToListsQuery = (
  read: ListsRead,
) => Observable<CreateQueryOptions<Paginatable<MediaListSummary>, Error>>;
