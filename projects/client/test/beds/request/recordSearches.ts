import { server } from '$mocks/server.ts';
import { http, HttpResponse, type JsonBodyType } from 'msw';

type SearchAnswer = JsonBodyType | (() => Response | Promise<Response>);

export function recordSearches(
  url: string,
  answer: SearchAnswer,
): ReadonlyArray<URLSearchParams> {
  const searches: URLSearchParams[] = [];
  server.use(
    http.get(url, ({ request }) => {
      searches.push(new URL(request.url).searchParams);
      return typeof answer === 'function'
        ? answer()
        : HttpResponse.json(answer);
    }),
  );

  return searches;
}
