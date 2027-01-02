type SentRequest = Readonly<{ method: string; url: string }>;
type RequestListener = (request: SentRequest) => void;

// Real timers, whatever a test fakes.
const { setTimeout } = globalThis;

const listeners = new Set<RequestListener>();
const inFlight = new Set<Promise<unknown>>();

const nextTask = () => new Promise((resolve) => setTimeout(resolve));

function toSentRequest(...[input, init]: Parameters<typeof fetch>): SentRequest {
  if (input instanceof Request) return input;

  // The app's own routes come as a path alone.
  const { href } = new URL(input, 'http://localhost');
  return { method: init?.method ?? 'GET', url: href };
}

// Wraps the mocked `fetch`, once per spec file, and returns what takes the wrapper off.
export function watchFetch(): () => void {
  const send = globalThis.fetch;

  globalThis.fetch = (input, init) => {
    const request = toSentRequest(input, init);
    listeners.forEach((listener) => listener(request));

    const answer = send(input, init);
    // Landed once its body is in, which comes after its headers.
    const landed = answer
      .then((response) => response.clone().arrayBuffer())
      .catch(() => undefined)
      .finally(() => inFlight.delete(landed));
    inFlight.add(landed);
    return answer;
  };

  return () => {
    globalThis.fetch = send;
  };
}

// Calls `listener` as the code under test calls `fetch`, before anything is sent.
export function onRequest(listener: RequestListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Waits for every request in flight or about to start, and for each one their answers send.
export async function requestsLanded(): Promise<void> {
  do {
    await Promise.all(inFlight);
    // An answer's reader runs, and may send the next, in a task of its own.
    await nextTask();
    await nextTask();
  } while (inFlight.size > 0);
}
