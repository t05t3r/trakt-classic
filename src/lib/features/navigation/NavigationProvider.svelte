<script lang="ts">
  import { afterNavigate, goto, onNavigate } from '$app/navigation';
  import { navigating, page } from '$app/state';
  import { closeOpenFlyouts } from '#lib/components/menus/openFlyouts.ts';
  import { closeOnNavigate } from '#lib/utils/navigation/closeOnNavigate.ts';
  import type { Snippet } from 'svelte';

  const { children }: { children: Snippet } = $props();

  closeOnNavigate(closeOpenFlyouts);

  // SvelteKit restores no scroll on a step over a push that kept the focus.
  onNavigate(({ type, to }) => {
    const scroll = type === 'popstate' ? to?.scroll : undefined;
    if (!scroll) return;

    return () => window.scrollTo(scroll.x, scroll.y);
  });

  // A redirected history step renders the target but keeps the old URL.
  afterNavigate(({ type }) => {
    if (type !== 'popstate') return;
    if (location.href === page.url.href) return;

    void goto(page.url.href, {
      shallow: true,
      replace: true,
      state: page.state,
    });
  });
</script>

{#if navigating.to}
  <div class="trakt-loading-bar" aria-hidden="true"></div>
{/if}

{@render children()}
