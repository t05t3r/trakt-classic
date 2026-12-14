import { SYNC_HISTORY_URL } from '$mocks/data/sync/SYNC_HISTORY_URL.ts';
import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';

type ServeAfterWriteParams = {
  readonly read: string;
  readonly answer: (
    info: { readonly request: Request },
  ) => Response | undefined | Promise<Response | undefined>;
};

// Until a history write posts, the read passes on to the next handler.
export function serveAfterWrite({ read, answer }: ServeAfterWriteParams) {
  const hasWritten = { value: false };
  server.use(
    http.post(SYNC_HISTORY_URL, () => {
      hasWritten.value = true;
      return new HttpResponse(null, { status: 201 });
    }),
    http.get(read, ({ request }) => {
      if (!hasWritten.value) return;
      return answer({ request });
    }),
  );
}
