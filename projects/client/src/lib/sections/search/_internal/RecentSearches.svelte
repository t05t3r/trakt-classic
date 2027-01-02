<script lang="ts">
  import { page } from '$app/state';
  import IconButton from '$lib/components/buttons/IconButton.svelte';
  import { createCellRetention } from '$lib/components/menus/createCellRetention.svelte.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { useRecentSearches } from '$lib/features/search/stores/useRecentSearches.ts';
  import { toRecentLink } from '$lib/features/search/toRecentLink.ts';
  import { toRecentSearchKey } from '$lib/features/search/toRecentSearchKey.ts';
  import SidenavNav from '$lib/sections/sidenav/SidenavNav.svelte';
  import IconX from '@tabler/icons-svelte/icons/x';
  import type { RecentSearchesProps } from './RecentSearchesProps.ts';

  const { type, query, field }: RecentSearchesProps = $props();

  const { recent, remove } = useRecentSearches();

  let body: HTMLElement | undefined = $state();

  const track = createCellRetention({
    cellSelector: () => '.sidenav-nav-row',
    body: () => body,
    fallback: () => field,
    update: () => $recent,
  });

  const currentKey = $derived(toRecentSearchKey({ term: query, type }));
  const items = $derived(
    $recent.map((search) => ({
      ...toRecentLink(search, page.url),
      search,
      selected: toRecentSearchKey(search) === currentKey,
    })),
  );
</script>

{#if items.length > 0}
  <div class="trakt-recent-searches" bind:this={body} {@attach track}>
    <SidenavNav label={m.text_comments_tab_recent()} {items}>
      {#snippet action({ search, removeLabel })}
        <IconButton
          label={removeLabel}
          icon={IconX}
          onclick={() => remove(search)}
        />
      {/snippet}
    </SidenavNav>
  </div>
{/if}
