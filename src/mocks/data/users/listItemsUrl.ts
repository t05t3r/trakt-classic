import { SIGNED_IN_ALIAS } from '$lib/utils/url/SIGNED_IN_ALIAS.ts';

// The items of one of a user's Lists, by its id or slug; a read's path goes on with their types.
export const listItemsUrl = (
  list: number | string,
  user: string = SIGNED_IN_ALIAS,
) => `http://localhost/users/${user}/lists/${list}/items`;
