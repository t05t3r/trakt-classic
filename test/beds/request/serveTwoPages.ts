import type { PageHeadersParams } from '#mocks/pageHeaders.ts';
import { server } from '#mocks/server.ts';
import { pagedResponse } from '#test/beds/request/pagedResponse.ts';
import { http, type JsonBodyType } from 'msw';

// A body, or an answer of the caller's own, so a spec can hold or fail that page or give it headers.
type PageAnswer = JsonBodyType | (() => Response | Promise<Response>);

type ServeTwoPagesParams = {
  url: string;
  first: PageAnswer;
  second: PageAnswer;
  // Sent with the body of page 1 alone, as Trakt does.
  listTotalRuntime?: number;
};

function answerPage(
  answer: PageAnswer,
  meta: PageHeadersParams,
) {
  return typeof answer === 'function'
    ? answer()
    : pagedResponse({ body: answer, pageCount: 2, ...meta });
}

// Returns the search params of each request it answered, in order.
export function serveTwoPages(
  { url, first, second, listTotalRuntime }: ServeTwoPagesParams,
): ReadonlyArray<URLSearchParams> {
  const searches: URLSearchParams[] = [];
  server.use(
    http.get(url, ({ request }) => {
      const search = new URL(request.url).searchParams;
      searches.push(search);

      return (search.get('page') ?? '1') === '1'
        ? answerPage(first, { listTotalRuntime })
        : answerPage(second, { page: 2 });
    }),
  );

  return searches;
}
