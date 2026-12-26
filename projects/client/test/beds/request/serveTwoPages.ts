import { server } from '$mocks/server.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { http, type JsonBodyType } from 'msw';

type ServeTwoPagesParams = {
  url: string;
  first: JsonBodyType;
  // A body, or an answer of the caller's own, so a spec can hold or fail that page.
  second: JsonBodyType | (() => Response | Promise<Response>);
};

export function serveTwoPages({ url, first, second }: ServeTwoPagesParams) {
  server.use(
    http.get(url, ({ request }) => {
      const page = new URL(request.url).searchParams.get('page') ?? '1';
      if (page === '1') return pagedResponse({ body: first, pageCount: 2 });

      return typeof second === 'function'
        ? second()
        : pagedResponse({ body: second, page: 2, pageCount: 2 });
    }),
  );
}
