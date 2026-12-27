import { WriteError } from '$lib/features/media-actions/WriteError.ts';
import { DEFAULT_RETRY_AFTER_SECONDS } from '$lib/utils/requests/DEFAULT_RETRY_AFTER_SECONDS.ts';
import { MAX_RETRY_AFTER_SECONDS } from '$lib/utils/requests/MAX_RETRY_AFTER_SECONDS.ts';
import { parseRetryAfter } from '$lib/utils/requests/parseRetryAfter.ts';
import { RATE_LIMITED } from '$lib/utils/requests/RATE_LIMITED.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { Observable } from 'rxjs';
import { WRITE_ATTEMPT_TIMEOUT_MS } from './WRITE_ATTEMPT_TIMEOUT_MS.ts';
import { WRITE_GAP_MS } from './WRITE_GAP_MS.ts';

export type WriteTask = (
  params: { onResponse: (response: Response) => void; signal: AbortSignal },
) => Promise<void>;

export type WriteQueue = {
  enqueue: (task: WriteTask) => Promise<void>;
  dispose: () => void;
};

export type CreateWriteQueueParams = {
  sessionExpired$: Observable<void>;
  gapMs?: number;
};

type Attempt =
  | { ok: true }
  | { ok: false; status?: number; retryAfter?: number };

const LIMIT_REACHED = 420;

function isRateLimited(
  attempt: Attempt,
): attempt is Extract<Attempt, { ok: false }> & {
  status: typeof RATE_LIMITED;
} {
  return !attempt.ok && attempt.status === RATE_LIMITED;
}

type SettleWithinParams = {
  settled: Promise<boolean>;
  controller: AbortController;
  onTimeout: () => boolean;
};

// Resolves on timeout even when the task ignores the abort, to free the slot.
function settleWithin(
  { settled, controller, onTimeout }: SettleWithinParams,
): Promise<boolean> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      controller.abort(new DOMException('The write timed out', 'TimeoutError'));
      resolve(onTimeout());
    }, WRITE_ATTEMPT_TIMEOUT_MS);

    settled.then((succeeded) => {
      clearTimeout(timer);
      resolve(succeeded);
    });
  });
}

async function runAttempt(task: WriteTask): Promise<Attempt> {
  const recorded: { last?: Response } = {};
  const onResponse = (response: Response) => {
    recorded.last = response;
  };
  const controller = new AbortController();

  const settled = Promise.resolve()
    .then(() => task({ onResponse, signal: controller.signal }))
    .then(() => true, () => false);
  const succeeded = await settleWithin({
    settled,
    controller,
    onTimeout: () => false,
  });

  const { last } = recorded;
  if (!last) return succeeded ? { ok: true } : { ok: false };
  // The server accepted the write, so a recorded 2xx succeeds even when the
  // task then throws or times out.
  if (last.ok) return { ok: true };

  return {
    ok: false,
    status: last.status,
    retryAfter: parseRetryAfter(last.headers.get('Retry-After')),
  };
}

function toWriteError(
  attempt: Attempt,
  closed: boolean,
): WriteError | undefined {
  if (attempt.ok) return;
  if (closed) return sessionExpiredError();
  if (isRateLimited(attempt)) return rateLimitedError(attempt);
  if (attempt.status === LIMIT_REACHED) {
    return new WriteError({ class: 'limit-reached' });
  }

  return new WriteError({ class: 'failed', status: attempt.status });
}

function rateLimitedError({ retryAfter }: { retryAfter?: number }): WriteError {
  return new WriteError({ class: 'rate-limited', retryAfter });
}

function sessionExpiredError(): WriteError {
  return new WriteError({ class: 'session-expired' });
}

export function createWriteQueue(
  { sessionExpired$, gapMs = WRITE_GAP_MS }: CreateWriteQueueParams,
): WriteQueue {
  const closeListeners = new Set<() => void>();
  const state: { closed: boolean; tail: Promise<void>; nextStartAt: number } = {
    closed: false,
    tail: Promise.resolve(),
    nextStartAt: 0,
  };

  const close = () => {
    state.closed = true;
    closeListeners.forEach((listener) => listener());
    closeListeners.clear();
  };

  const waitUnlessClosed = (ms: number) =>
    new Promise<void>((resolve) => {
      if (state.closed || ms <= 0) return resolve();

      const wake = () => {
        clearTimeout(timeout);
        closeListeners.delete(wake);
        resolve();
      };
      const timeout = setTimeout(wake, ms);
      closeListeners.add(wake);
    });

  // Past the cap a write fails at once, so no wait outlasts it or overflows the timer.
  const waitForStart = async ({ retryAfter }: { retryAfter?: number } = {}) => {
    if (state.closed) throw sessionExpiredError();

    const wait = state.nextStartAt - performance.now();
    if (wait > time.seconds(MAX_RETRY_AFTER_SECONDS)) {
      throw rateLimitedError({ retryAfter });
    }

    await waitUnlessClosed(wait);
    if (state.closed) throw sessionExpiredError();

    state.nextStartAt = performance.now() + gapMs;
  };

  // A 429 pauses every write behind it, not only its own retry.
  const pauseAfter = (attempt: Attempt) => {
    if (!isRateLimited(attempt)) return;

    const retryAfter = attempt.retryAfter ?? DEFAULT_RETRY_AFTER_SECONDS;
    state.nextStartAt = Math.max(
      state.nextStartAt,
      performance.now() + time.seconds(retryAfter),
    );
  };

  const runAndPause = async (task: WriteTask) => {
    const result = await runAttempt(task);
    pauseAfter(result);
    return result;
  };

  const settle = (attempt: Attempt) => {
    const error = toWriteError(attempt, state.closed);
    if (error) throw error;
  };

  const execute = async (task: WriteTask) => {
    await waitForStart();
    const first = await runAndPause(task);
    if (!isRateLimited(first)) return settle(first);

    await waitForStart(first);
    return settle(await runAndPause(task));
  };

  const enqueue = (task: WriteTask) => {
    if (state.closed) return Promise.reject(sessionExpiredError());

    return new Promise<void>((resolve, reject) => {
      const cancel = () => reject(sessionExpiredError());
      closeListeners.add(cancel);

      state.tail = state.tail.then(() => {
        // A task cancelled by an expired Session has left the listeners.
        if (!closeListeners.delete(cancel)) return;

        return execute(task).then(resolve, reject);
      });
    });
  };

  const subscription = sessionExpired$.subscribe(close);

  return { enqueue, dispose: () => subscription.unsubscribe() };
}
