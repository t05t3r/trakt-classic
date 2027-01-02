import { afterNavigate } from '$app/navigation';
import { throwUncaught } from '$test/beds/errors/throwUncaught.ts';
import { paragraphSnippet } from '$test/beds/text/paragraphSnippet.ts';
import { fireNavigation } from '$test/beds/url/fireNavigation.ts';
import { render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import ErrorProvider from './ErrorProvider.svelte';

const renderProvider = () =>
  render(ErrorProvider, {
    props: {
      failed: paragraphSnippet('Crashed'),
      children: paragraphSnippet('App'),
    },
  });

describe('component: ErrorProvider', () => {
  it('should show the app until an error is thrown', () => {
    renderProvider();

    expect(screen.getByText('App')).toBeVisible();
    expect(screen.queryByText('Crashed')).toBeNull();
  });

  it("should show the failed page in the app's place once the app's own code throws", async () => {
    renderProvider();

    throwUncaught();
    await tick();

    expect(screen.getByText('Crashed')).toBeVisible();
    expect(screen.queryByText('App')).toBeNull();
  });

  it.each([
    {
      name: "another site's script",
      error: { stack: 'at run (https://ads.example/tag.js:1:1)' },
    },
    {
      name: 'a script a browser shell injected',
      error: { stack: `global code@${window.location.origin}/dashboard` },
    },
    {
      name: 'an extension that touched the page',
      error: {
        stack:
          `at run (chrome-extension://abc/content.js:1:1)\nat ${window.location.origin}/_app/app.js:1:1`,
      },
    },
    {
      name: 'a blocked frame',
      error: {
        name: 'SecurityError',
        message: 'Blocked a frame from accessing another',
      },
    },
    {
      name: 'a cross-origin object',
      error: {
        name: 'SecurityError',
        message: 'Permission denied on cross-origin object',
      },
    },
    { name: 'another origin, its details hidden', error: null },
  ])('should keep the app on an error of $name', async ({ error }) => {
    renderProvider();

    throwUncaught(error);
    await tick();

    expect(screen.getByText('App')).toBeVisible();
    expect(screen.queryByText('Crashed')).toBeNull();
  });

  it('should bring the app back once a navigation lands', async () => {
    renderProvider();
    throwUncaught();
    await tick();

    fireNavigation(afterNavigate);
    await tick();

    expect(screen.getByText('App')).toBeVisible();
    expect(screen.queryByText('Crashed')).toBeNull();
  });
});
