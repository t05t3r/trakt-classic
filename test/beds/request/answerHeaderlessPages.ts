import { HttpResponse, type JsonBodyType } from 'msw';

export function answerHeaderlessPages(pages: ReadonlyArray<JsonBodyType>) {
  return ({ request }: { readonly request: Request }) => {
    const page = Number(new URL(request.url).searchParams.get('page') ?? 1);
    const body = page >= 1 ? pages.at(page - 1) : undefined;
    return HttpResponse.json(body ?? {});
  };
}
