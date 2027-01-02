<script lang="ts">
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { toFailedStatus } from '$lib/features/query/toFailedStatus.ts';
  import EpisodeSquares from './EpisodeSquares.svelte';
  import SeasonMenu from './SeasonMenu.svelte';
  import SeasonRow from './SeasonRow.svelte';
  import type { SeasonsListProps } from './SeasonsListProps.ts';
  import { toggleSeasonExpansion } from './toggleSeasonExpansion.ts';

  const {
    show,
    describedBy,
    canHide,
    expansion,
    onexpansion,
    seasons,
    hiddenRead,
    isUpdating,
    onhide,
    onunhide,
  }: SeasonsListProps = $props();

  const listId = $props.id();

  const hasListed = $derived(
    $seasons.kind === 'ready' && $seasons.data.length > 0,
  );
  // Until a season is listed, one line above stands for both reads: the seasons' wait, a failure, the hidden read's wait.
  const status = $derived.by(() => {
    if (hasListed || $seasons.kind === 'loading' || !$hiddenRead) {
      return $seasons;
    }

    return toFailedStatus([$seasons, $hiddenRead]) ??
      ($hiddenRead.kind === 'loading' ? $hiddenRead : $seasons);
  });
</script>

{#snippet none()}
  <EmptyState>{m.text_seasons_empty()}</EmptyState>
{/snippet}

{#snippet nothing()}{/snippet}

<StatusFrame {status} empty={none} {describedBy}>
  {#snippet children(listed)}
    <!-- A season with no aired episode has no episodes to expand. -->
    {const airedSeasons = $derived(
      listed
        .filter(({ progress }) => progress.total > 0)
        .map(({ progress }) => progress.number),
    )}
    {#if listed.length > 0}
      <ul class="seasons-list-rows" role="list">
        {#each listed as row (row.progress.number)}
          {const season = $derived(row.progress.number)}
          {const episodesId = $derived(`${listId}-${season}`)}
          {const isExpanded = $derived(
            expansion.has(season) && airedSeasons.includes(season),
          )}
          <li>
            <SeasonRow
              {row}
              {show}
              {isExpanded}
              controls={episodesId}
              ontoggle={() =>
                onexpansion(toggleSeasonExpansion({ expansion, season }))}
            >
              {#snippet menu()}
                {#if canHide}
                  <SeasonMenu
                    number={season}
                    isHidden={row.isHidden}
                    hides={row.hides}
                    {isUpdating}
                    {onhide}
                    {onunhide}
                  />
                {/if}
              {/snippet}
            </SeasonRow>
            <!-- A season with no aired episode has no toggle, so its announced ones show from the start. -->
            <div id={episodesId} class="seasons-list-episodes">
              {#if isExpanded || !airedSeasons.includes(season)}
                <EpisodeSquares {show} season={row.progress} />
              {/if}
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  {/snippet}
</StatusFrame>
{#if $hiddenRead}
  <!-- The list above holds its seasons, so only its wait and its failure show here.
    Kept mounted, since it takes the focus of its own pressed retry. -->
  <div
    class={[
      'seasons-list-hidden-read',
      { 'is-apart': hasListed && $hiddenRead.kind !== 'ready' },
    ]}
  >
    <StatusFrame
      status={hasListed ? $hiddenRead : { kind: 'empty' }}
      empty={nothing}
      children={nothing}
      {describedBy}
    />
  </div>
{/if}

<style lang="scss">
  .seasons-list-rows {
    margin: var(--ni-0);
    padding: var(--ni-0);
    list-style: none;
  }

  .seasons-list-episodes:not(:empty) {
    padding-block: var(--ni-5);
  }

  .seasons-list-hidden-read.is-apart {
    margin-block-start: var(--ni-10);
  }
</style>
