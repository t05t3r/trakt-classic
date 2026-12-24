import { LIST_RESPONSE } from '$mocks/data/users/LIST_RESPONSE.ts';

export const WATCH_NEXT_LIST_RESPONSE = {
  ...LIST_RESPONSE,
  name: 'Watch next',
  ids: { trakt: 6789, slug: 'watch-next' },
};
