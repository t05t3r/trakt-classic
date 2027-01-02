import type { Session } from '$lib/features/auth/models/Session.ts';
import StoreTestBed from '$test/beds/store/StoreTestBed.svelte';
import { render } from '@testing-library/svelte';

export async function renderRemovableStore<T>(
  factory: () => T,
  session?: Session | null,
) {
  const rendered = Promise.withResolvers<T>();
  const { rerender } = render(StoreTestBed, {
    props: { run: () => rendered.resolve(factory()), session },
  });

  return {
    store: await rendered.promise,
    // Destroys only the component that holds the store: the providers stay.
    remove: () => rerender({ run: undefined }),
  };
}
