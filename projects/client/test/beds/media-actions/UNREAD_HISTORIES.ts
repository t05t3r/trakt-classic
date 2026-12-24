import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';

const READ = { method: 'get', url: WATCHED_MOVIES_URL } as const;

// A history never read yet: `serve` holds the first read of the watched movies, or fails it.
export const UNREAD_HISTORIES = [
  { when: 'before the history is in', serve: () => holdRequest(READ) },
  {
    when: 'once the first history read failed',
    serve: () => holdRequest({ ...READ, answer: notFound }).release(),
  },
] as const;
