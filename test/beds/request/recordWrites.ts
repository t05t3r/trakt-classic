import { toRequestLabel } from '#mocks/toRequestLabel.ts';
import { onRequest } from '#test/beds/request/fetchWatch.ts';
import { onTestFinished } from 'vitest';

// Records every request but a GET, as `METHOD /path`, until the test ends.
export function recordWrites(): ReadonlyArray<string> {
  const writes: string[] = [];
  onTestFinished(
    onRequest(({ method, url }) => {
      if (method === 'GET') return;
      writes.push(toRequestLabel(method, url));
    }),
  );
  return writes;
}
