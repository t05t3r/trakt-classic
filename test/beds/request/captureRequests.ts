import { toRequestLabel } from '#mocks/toRequestLabel.ts';
import { onRequest } from '#test/beds/request/fetchWatch.ts';

type CaptureRequestsOptions = {
  pathIncludes?: string;
};

export async function captureRequests(
  run: () => Promise<unknown>,
  { pathIncludes = '' }: CaptureRequestsOptions = {},
): Promise<string[]> {
  const requests: string[] = [];
  const stop = onRequest(({ method, url }) => {
    if (!new URL(url).pathname.includes(pathIncludes)) return;

    requests.push(toRequestLabel(method, url));
  });

  try {
    await run();
  } finally {
    stop();
  }

  return requests;
}
