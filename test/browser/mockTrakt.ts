import type { BrowserContext, Request, Route } from '@playwright/test';
import { getResponse, http, HttpResponse } from 'msw';
import { PersonSearchResponseMock } from '#mocks/data/search/response/PersonSearchResponseMock.ts';
import { SearchSiloResponseMock } from '#mocks/data/search/response/SearchSiloResponseMock.ts';
import { ShowSiloCommentsResponseMock } from '#mocks/data/summary/shows/silo/response/ShowSiloCommentsResponseMock.ts';
import { ShowSiloResponseMock } from '#mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { HANDLERS } from '#mocks/HANDLERS.ts';

const TRAKT = /^https:\/\/api\.trakt\.tv/;
const IMAGES = /^https?:\/\/[^/]+\/img\/|^https:\/\/(secure\.gravatar|static\.klipy)\.com/;
// On these routes the server itself would call Trakt.
const AUTH_ROUTES = /^https?:\/\/[^/]+\/auth\//;

const COMMENT = 'http://localhost/comments/420';

const ANSWERS = [
  // The specs' search finds nothing.
  http.get('http://localhost/search/movie,show', () => HttpResponse.json(SearchSiloResponseMock)),
  http.get('http://localhost/search/person', () => HttpResponse.json(PersonSearchResponseMock)),
  // Each spec of a comment's page serves its own.
  http.get(COMMENT, () => HttpResponse.json(ShowSiloCommentsResponseMock.at(0))),
  http.get(`${COMMENT}/item`, () =>
    HttpResponse.json({ type: 'show', show: ShowSiloResponseMock }),
  ),
  ...HANDLERS,
  http.get('http://localhost/movies/:slug/releases', () => HttpResponse.json([])),
];

function toMockRequest(request: Request) {
  // The handlers answer on the origin the specs use.
  return new Request(request.url().replace(TRAKT, 'http://localhost'), {
    method: request.method(),
    body: request.postData(),
  });
}

async function answerFromMocks(route: Route) {
  const answer = await getResponse(ANSWERS, toMockRequest(route.request()));
  if (!answer) return route.abort();

  return route.fulfill({
    status: answer.status,
    headers: {
      ...Object.fromEntries(answer.headers),
      'access-control-allow-origin': '*',
      'access-control-expose-headers': '*',
    },
    body: await answer.text(),
  });
}

export async function mockTrakt(context: BrowserContext) {
  await context.route(TRAKT, answerFromMocks);
  await context.route(AUTH_ROUTES, (route) => route.abort());
  await context.route(IMAGES, (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg"/>',
    }),
  );
}
