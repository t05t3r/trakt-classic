import { server } from '#mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { firstValueFrom, type Observable } from 'rxjs';

type RecordBodiesOptions =
  & {
    readonly method?: 'post' | 'put';
    readonly reads?: ReadonlyArray<Observable<unknown>>;
  }
  & (
    | { readonly status?: number; readonly answer?: never }
    | {
      readonly answer: () => Response | Promise<Response>;
      readonly status?: never;
    }
  );

// Keeps each body with the reads' values as it arrives, so a spec sees the store mid-write while the answer waits.
export function recordBodies(
  url: string,
  {
    method = 'post',
    status = 200,
    answer = () => new HttpResponse(null, { status }),
    reads = [],
  }: RecordBodiesOptions = {},
): ReadonlyArray<unknown> {
  const bodies: unknown[] = [];
  server.use(
    http[method](url, async ({ request }) => {
      // A write with no body, such as a List like, records undefined.
      const text = await request.text();
      const body: unknown = text === '' ? undefined : JSON.parse(text);
      const readings = await Promise.all(
        reads.map((read) => firstValueFrom(read)),
      );
      // One push, so two writes in flight to one URL never interleave their entries.
      bodies.push(body, ...readings);
      return answer();
    }),
  );

  return bodies;
}
