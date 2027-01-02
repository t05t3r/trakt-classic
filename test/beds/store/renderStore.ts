import type { Session } from '$lib/features/auth/models/Session.ts';
import { renderRemovableStore } from '$test/beds/store/renderRemovableStore.ts';

export async function renderStore<T>(
  factory: () => T,
  session?: Session | null,
): Promise<T> {
  const { store } = await renderRemovableStore(factory, session);

  return store;
}
