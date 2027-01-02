<script lang="ts">
  import { afterNavigate, replaceState } from '$app/navigation';
  import { page } from '$app/state';
  import { closeOpenFlyouts } from '$lib/components/menus/openFlyouts.ts';
  import { closeOnNavigate } from '$lib/utils/navigation/closeOnNavigate.ts';
  import type { Snippet } from 'svelte';

  const { children }: { children: Snippet } = $props();

  closeOnNavigate(closeOpenFlyouts);

  // A redirected history step renders the target but keeps the old URL.
  afterNavigate(({ type }) => {
    if (type !== 'popstate') return;
    if (location.href === page.url.href) return;

    // oxvelte-disable-next-line svelte/no-navigation-without-resolve -- page.url is resolved
    replaceState(page.url, page.state);
  });
</script>

{@render children()}
