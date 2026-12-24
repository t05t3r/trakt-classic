<script lang="ts">
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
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
</script>

{#snippet none()}
  <EmptyState>{m.text_seasons_empty()}</EmptyState>
{/snippet}

{#snippet nothing()}{/snippet}

<StatusFrame status={$seasons} empty={none} {describedBy}>
  {#snippet children(listed)}
    <!-- A season with no aired episode has no episodes to expand. -->
    {@const airedSeasons = listed
      .filter(({ progress }) => progress.total > 0)
      .map(({ progress }) => progress.number)}
    {#if listed.length > 0}
      <ul class="seasons-list-rows" role="list">
        {#each listed as row (row.progress.number)}
          {@const season = row.progress.number}
          {@const episodesId = `${listId}-${season}`}
          {@const isExpanded = expansion.has(season) &&
            airedSeasons.includes(season)}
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
  <!-- The list above holds its seasons, so only its wait and its failure show here. -->
  <StatusFrame
    status={$hiddenRead}
    empty={nothing}
    children={nothing}
    {describedBy}
  />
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
</style>
