<script lang="ts">
  import * as m from '#lib/features/i18n/messages.ts';
  import EpisodesBlock from '#lib/features/summary/components/EpisodesBlock.svelte';
  import {
    type SeasonParams,
    useSeason,
  } from '#lib/features/summary/stores/useSeason.ts';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import { fromRune } from '#lib/utils/store/fromRune.svelte.ts';
  import SummaryFrame from './_internal/SummaryFrame.svelte';
  import type { AnchoredSection } from './_internal/SummaryFrameProps.ts';
  import { toSeasonStatsRows } from './_internal/toSeasonStatsRows.ts';
  import { toSwitcherEntries } from './_internal/toSwitcherEntries.ts';
  import { toTitleHead } from './_internal/toTitleHead.ts';

  const { slug, season: seasonNumber }: SeasonParams = $props();

  const {
    season,
    show,
    ratings: seasonRatings,
    stats,
    commentsStatus,
    peopleStatus,
    episodesStatus,
    episodeCount,
    progressStatus,
    seasons,
    neighbours: seasonNeighbours,
    listsStatus,
    listsCount,
  } = useSeason(fromRune(() => ({ slug, season: seasonNumber })));

  const address = $derived(
    { type: 'season', slug, season: seasonNumber } as const,
  );

  const title = $derived(
    $season && $show
      ? toTitleHead({
        type: 'season',
        address,
        entry: { season: $season, show: $show },
      })
      : undefined,
  );

  const extra: ReadonlyArray<AnchoredSection> = $derived([
    {
      id: 'episodes',
      label: countText.word({ count: $episodeCount, unit: 'episodesTitle' }),
      count: $episodeCount,
      content: episodesContent,
      after: 'people',
    },
  ]);
</script>

{#snippet episodesContent()}
  {#if $show}
    <EpisodesBlock
      show={$show}
      status={$episodesStatus}
      count={$episodeCount}
    />
  {/if}
{/snippet}

{#if $season && $show && title}
  <SummaryFrame
    {...title.head}
    neighbours={{
      ...$seasonNeighbours,
      previousLabel: m.button_label_previous_season(),
      nextLabel: m.button_label_next_season(),
    }}
    stats={$stats}
    ratings={{
      rating: $seasonRatings,
      earliestReleaseDate: $season.airDate,
    }}
    overview={{
      rows: toSeasonStatsRows({ season: $season, show: $show }),
      overview: $season.overview ?? '',
    }}
    progress={$progressStatus}
    switcher={{
      label: m.label_switcher_season(),
      entries: toSwitcherEntries({
        type: 'season',
        slug,
        seasons: $seasons,
        current: seasonNumber,
      }),
    }}
    people={$peopleStatus}
    lists={{
      status: $listsStatus,
      count: $listsCount,
    }}
    comments={{ status: $commentsStatus, target: address }}
    {extra}
  />
{/if}
