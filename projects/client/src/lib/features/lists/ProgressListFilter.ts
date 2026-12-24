import type { ListRef } from '$lib/requests/models/ListRef.ts';

// A personal filter names its List by the numeric id, in `slug`.
export type ProgressListFilter = 'watchlist' | 'favorites' | ListRef;
