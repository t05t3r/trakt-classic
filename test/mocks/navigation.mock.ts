import { vi } from 'vitest';

vi.mock('$app/navigation', async () => {
  const { pageState } = await import('#test/mocks/pageState.svelte.ts');
  return {
    goto: vi.fn(function () {
      return Promise.resolve();
    }),
    beforeNavigate: vi.fn(function () {}),
    afterNavigate: vi.fn(function () {}),
    // The state lands and the URL stays, as with the '' the app passes.
    replaceState: vi.fn(function (_url: string | URL, state: App.PageState) {
      pageState.current = state;
    }),
  };
});
