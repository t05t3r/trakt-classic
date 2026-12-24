import { LIST_RESPONSE } from '$mocks/data/users/LIST_RESPONSE.ts';

// More liked than the first, which comes before it in the viewer's order.
export const SECOND_LIST_RESPONSE = {
  ...LIST_RESPONSE,
  name: 'Rewatch',
  ids: { trakt: 6790, slug: 'rewatch' },
  likes: LIST_RESPONSE.likes + 1,
};
