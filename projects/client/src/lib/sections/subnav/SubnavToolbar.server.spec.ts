// @vitest-environment node
import { importWithBrowser } from '$test/beds/environment/importWithBrowser.ts';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';

describe('section: SubnavToolbar on the server', () => {
  it.each(['start', 'end'] as const)(
    "should draw a pinned control in the start block and at the phone row's %s, as the width is unknown",
    async (phoneSide) => {
      const { render, SubnavToolbar } = await importWithBrowser({
        browser: false,
        load: async () => ({
          render: (await import('svelte/server')).render,
          SubnavToolbar: (await import('./SubnavToolbar.svelte')).default,
        }),
      });

      const { body } = render(SubnavToolbar<string>, {
        props: {
          start: createRawSnippet(() => ({ render: () => '<i>Start</i>' })),
          pinned: {
            control: createRawSnippet(() => ({ render: () => '<i>Pin</i>' })),
            phoneSide,
          },
        },
      });

      expect(body.match(/<i>Pin<\/i>/g)).toHaveLength(2);
      expect(body).toMatch(
        new RegExp(
          `<div class="toolbar-pinned[^>]*data-side="${phoneSide}"`,
        ),
      );
    },
  );
});
