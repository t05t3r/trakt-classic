import { useWaitForQueriesIdle } from '#test/beds/query/useWaitForQueriesIdle.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { BehaviorSubject, type Observable } from 'rxjs';

type OwnMarkStoreParams<S, R> = {
  store: (read: BehaviorSubject<R>) => S;
  mark: (store: S) => Observable<unknown>;
  // The first value of the count or counts a read gives.
  first: R;
};

// Resolves once the read of the viewer's marks has settled, known or failed; `read` moves the counts.
export async function renderOwnMark<S extends object, R>({
  store,
  mark,
  first,
}: OwnMarkStoreParams<S, R>) {
  const read = new BehaviorSubject(first);
  const rendered = await renderStore(() => ({
    ...store(read),
    waitForQueriesIdle: useWaitForQueriesIdle(),
  }));
  collectDistinctStates(mark(rendered));
  await rendered.waitForQueriesIdle();

  return { rendered, read };
}
