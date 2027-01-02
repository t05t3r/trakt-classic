<script lang="ts">
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import MessageWithBold from '$lib/components/text/MessageWithBold.svelte';
  import IconCornerDownLeft from '@tabler/icons-svelte/icons/corner-down-left';
  import SearchPanelGroup from './SearchPanelGroup.svelte';
  import SearchPanelLink from './SearchPanelLink.svelte';
  import SearchPanelRow from './SearchPanelRow.svelte';
  import type { SearchPanelSectionProps } from './SearchPanelSectionProps.ts';

  const { heading, status, viewAll, target, onopen, field }:
    SearchPanelSectionProps = $props();
</script>

<div
  class={[
    'trakt-search-panel-section',
    { 'is-loading': status.kind === 'loading' },
  ]}
>
  <SearchPanelGroup {heading}>
    <div class="search-section-rows">
      <StatusFrame {status} fallback={field}>
        <!-- The panel leaves an empty section out whole. -->
        {#snippet empty()}{/snippet}
        {#snippet children(rows)}
          {#each rows as row (row.key)}
            <SearchPanelRow {row} target={target(row.key)} {onopen} />
          {/each}
        {/snippet}
      </StatusFrame>
    </div>
    {#if viewAll}
      <div class="search-section-view-all">
        <SearchPanelLink
          link={viewAll}
          target={target(viewAll.key)}
          detail={viewAll.detail}
        >
          {#snippet glyph()}<IconCornerDownLeft aria-hidden="true" />{/snippet}
          <MessageWithBold message={`${viewAll.label} `} />
        </SearchPanelLink>
      </div>
    {/if}
  </SearchPanelGroup>
</div>

<style lang="scss">
  .trakt-search-panel-section {
    min-width: var(--ni-0);

    &.is-loading .search-section-rows {
      display: grid;
      place-items: center;
      height: var(--search-panel-pending-height);
    }

    .search-section-view-all {
      margin-block-start: var(--ni-5);
    }
  }
</style>
