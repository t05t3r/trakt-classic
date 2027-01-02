import type { GotoOptions } from '$app/navigation';
import { vi } from 'vitest';

vi.mock('$app/navigation', async () => {
  const { pageState } = await import('#test/mocks/pageState.svelte.ts');
  return {
    // A shallow one's state lands after the call, and the URL stays, as with the '' the app passes.
    goto: vi.fn(async function (_url: string | URL, options?: GotoOptions) {
      await Promise.resolve();
      if (options?.shallow) pageState.current = options.state ?? {};
    }),
    beforeNavigate: vi.fn(function () {}),
    afterNavigate: vi.fn(function () {}),
    onNavigate: vi.fn(function () {}),
  };
});
