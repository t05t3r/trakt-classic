import { likedListsQuery } from '$lib/requests/queries/users/likedListsQuery.ts';

// The one key the liked Lists views and a List's liked state share.
export const currentUserLikedListsQuery = () => likedListsQuery({ limit: 100 });
