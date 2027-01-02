import { useUser } from '#lib/features/auth/stores/useUser.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { firstValueFrom, map, type Observable } from 'rxjs';

// The first read once the settings have landed, so a failed settings read never resolves.
export async function readWithSettings<T>(
  factory: () => Observable<T>,
): Promise<T> {
  const { store, settings } = await renderStore(() => ({
    store: factory(),
    settings: useUser().user.pipe(map(($user) => $user.data)),
  }));
  await readKnown(settings);

  return firstValueFrom(store);
}
