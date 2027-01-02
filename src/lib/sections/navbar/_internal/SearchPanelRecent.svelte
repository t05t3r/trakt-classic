<script lang="ts">
  import { page } from '$app/state';
  import IconButton from '#lib/components/buttons/IconButton.svelte';
  import { createCellRetention } from '#lib/components/menus/createCellRetention.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import { useRecentSearches } from '#lib/features/search/stores/useRecentSearches.ts';
  import { toRecentLink } from '#lib/features/search/toRecentLink.ts';
  import { toRecentSearchKey } from '#lib/features/search/toRecentSearchKey.ts';
  import IconHistory from '@tabler/icons-svelte/icons/history';
  import IconX from '@tabler/icons-svelte/icons/x';
  import type { PanelTarget } from './PanelTarget.ts';
  import SearchPanelGroup from './SearchPanelGroup.svelte';
  import SearchPanelLink from './SearchPanelLink.svelte';

  type SearchPanelRecentProps = {
    target: PanelTarget;
    // Takes the focus once the last search is removed.
    field: HTMLElement | undefined;
  };

  const { target, field }: SearchPanelRecentProps = $props();

  const { recent, remove } = useRecentSearches();

  let body: HTMLElement | undefined = $state();

  const track = createCellRetention({
    cellSelector: () => '.trakt-search-panel-link',
    body: () => body,
    fallback: () => field,
    update: () => $recent,
  });
</script>

{#if $recent.length > 0}
  <div class="trakt-search-panel-recent" bind:this={body} {@attach track}>
    <SearchPanelGroup heading={m.text_comments_tab_recent()}>
      {#each $recent as search (toRecentSearchKey(search))}
        {const link = $derived(toRecentLink(search, page.url))}
        <SearchPanelLink
          {link}
          target={target(toRecentSearchKey(search))}
          detail={link.detail}
        >
          {#snippet glyph()}<IconHistory aria-hidden="true" />{/snippet}
          {`${link.label} `}
          {#snippet action()}
            <IconButton
              label={link.removeLabel}
              icon={IconX}
              onclick={() => remove(search)}
            />
          {/snippet}
        </SearchPanelLink>
      {/each}
    </SearchPanelGroup>
  </div>
{/if}
