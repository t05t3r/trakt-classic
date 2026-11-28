<script lang="ts">
  import {
    afterNavigate,
    beforeNavigate,
    replaceState,
  } from '$app/navigation';
  import { page } from '$app/state';
  import { closeOpenFlyouts } from '$lib/components/menus/openFlyouts.ts';
  import type { Snippet } from 'svelte';

  const { children }: { children: Snippet } = $props();

  // Before, not after: the close returns the focus to the trigger, which an in-page navigation
  // keeps and any other resets; a close after it would undo that reset.
  beforeNavigate(closeOpenFlyouts);

  // A redirected history step renders the target but keeps the old URL.
  afterNavigate(({ type }) => {
    if (type !== 'popstate') return;
    if (location.href === page.url.href) return;

    replaceState(page.url, page.state);
  });
</script>

{@render children()}
