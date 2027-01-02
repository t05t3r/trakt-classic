import { onTestFinished, vi } from 'vitest';

type ImportWithBrowserParams<T> = {
  browser: boolean;
  load: () => Promise<T>;
};

// A module binds `browser` at import, so it is imported afresh under the mock.
export async function importWithBrowser<T>({
  browser,
  load,
}: ImportWithBrowserParams<T>): Promise<T> {
  vi.resetModules();
  vi.doMock('$app/env', () => ({ browser }));
  onTestFinished(() => {
    vi.doUnmock('$app/env');
    vi.resetModules();
  });

  return await load();
}
