// A frame of the app's own code, as the browser writes one in a stack.
const toOwnFrame = () =>
  `at load (${window.location.origin}/_app/immutable/app.js:1:1)`;

const toError = (
  { name = 'TypeError', message = 'x is undefined', stack = toOwnFrame() }:
    Partial<Error>,
) => Object.assign(new Error(message), { name, stack });

// Reports an error nothing caught, thrown by the app's own code unless `stack` says otherwise.
// `null` is another origin's error, whose details the browser hides.
export function throwUncaught(thrown: Partial<Error> | null = {}) {
  const error = thrown && toError(thrown);

  // Deno hands a window error to the process, where Vitest would fail the run on it.
  const listeners = process.listeners('uncaughtException');
  process.removeAllListeners('uncaughtException');
  window.dispatchEvent(new ErrorEvent('error', { error }));
  listeners.forEach((listener) => process.on('uncaughtException', listener));
}
