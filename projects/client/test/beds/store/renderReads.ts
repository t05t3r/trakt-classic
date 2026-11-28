import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { collectDistinctStates } from '$test/beds/store/collectDistinctStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import type { Observable } from 'rxjs';

// Every distinct read of the rendered stream, kept subscribed, beside the late-request wait.
export async function renderReads<T>(
  factory: () => Observable<T>,
): Promise<{
  reads: ReadonlyArray<T>;
  waitForLateRequests: () => Promise<void>;
}> {
  const { read, waitForLateRequests } = await renderStore(() => ({
    read: factory(),
    waitForLateRequests: useWaitForLateRequests(),
  }));

  return { reads: collectDistinctStates(read), waitForLateRequests };
}
