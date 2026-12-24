<script lang="ts">
  import PrevNextNav from '$lib/components/pagination/PrevNextNav.svelte';
  import ListRowsFrame from '$lib/features/lists/components/ListRowsFrame.svelte';
  import TitleListRow from '$lib/features/lists/components/TitleListRow.svelte';
  import { toTargetKey } from '$lib/features/media-actions/toTargetKey.ts';
  import FrameGrid from '$lib/sections/sidenav/FrameGrid.svelte';
  import SearchMediaCard from './SearchMediaCard.svelte';
  import SearchPersonCard from './SearchPersonCard.svelte';
  import type { SearchResultsProps } from './SearchResultsProps.ts';

  const { results, steps, emptyText }: SearchResultsProps = $props();
</script>

<div class="trakt-search-results">
  {#if results.kind === 'media'}
    <FrameGrid
      status={results.status}
      {emptyText}
      {steps}
      key={({ card: { target } }) => toTargetKey(target.type, target.id)}
    >
      {#snippet item(row)}
        <SearchMediaCard {row} />
      {/snippet}
    </FrameGrid>
  {:else if results.kind === 'people'}
    <FrameGrid
      status={results.status}
      {emptyText}
      {steps}
      key={(person) => person.id}
    >
      {#snippet item(person)}
        <SearchPersonCard {person} />
      {/snippet}
    </FrameGrid>
  {:else}
    <ListRowsFrame
      status={results.status}
      empty={emptyText}
      --list-rows-state-margin="var(--ni-0)"
    >
      {#snippet row(list)}
        <div class="search-list-row"><TitleListRow {list} /></div>
      {/snippet}
    </ListRowsFrame>
    {#if results.status.kind === 'ready'}
      <PrevNextNav {...steps} />
    {/if}
  {/if}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-search-results {
    .search-list-row {
      padding-inline: var(--gutter);

      @include for-mobile {
        padding-inline: var(--gutter-half);
      }
    }
  }
</style>
