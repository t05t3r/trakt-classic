import { server } from '$mocks/server.ts';
import { answerHeaderlessPages } from '$test/beds/request/answerHeaderlessPages.ts';
import { http, type JsonBodyType } from 'msw';

type ServeHeaderlessPagesParams = {
  url: string;
  pages: ReadonlyArray<JsonBodyType>;
};

export function serveHeaderlessPages(
  { url, pages }: ServeHeaderlessPagesParams,
) {
  server.use(http.get(url, answerHeaderlessPages(pages)));
}
