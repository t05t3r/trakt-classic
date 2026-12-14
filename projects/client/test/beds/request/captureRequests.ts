import { server } from '$mocks/server.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';

type CaptureRequestsOptions = {
  pathIncludes?: string;
};

export async function captureRequests(
  run: () => Promise<unknown>,
  { pathIncludes = '' }: CaptureRequestsOptions = {},
): Promise<string[]> {
  const requests: string[] = [];
  const record = ({ request }: { request: Request }) => {
    if (!new URL(request.url).pathname.includes(pathIncludes)) return;

    requests.push(toRequestLabel(request.method, request.url));
  };

  server.events.on('request:start', record);
  try {
    await run();
  } finally {
    server.events.removeListener('request:start', record);
  }

  return requests;
}
