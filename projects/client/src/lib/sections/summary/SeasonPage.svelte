<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import EpisodesBlock from '$lib/features/summary/components/EpisodesBlock.svelte';
  import {
    type SeasonParams,
    useSeason,
  } from '$lib/features/summary/stores/useSeason.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import SummaryFrame from './_internal/SummaryFrame.svelte';
  import type { AnchoredSection } from './_internal/SummaryFrameProps.ts';
  import { toSeasonHead } from './_internal/toSeasonHead.ts';
  import { toSeasonStatsRows } from './_internal/toSeasonStatsRows.ts';
  import { toSwitcherEntries } from './_internal/toSwitcherEntries.ts';

  const { slug, season: seasonNumber }: SeasonParams = $props();

  const {
    season,
    show,
    year,
    poster: seasonPoster,
    ratings: seasonRatings,
    stats,
    commentsStatus,
    castStatus,
    episodesStatus,
    episodeCount,
    progressStatus,
    seasons,
    neighbours: seasonNeighbours,
    listsStatus,
    listsCount,
  } = useSeason(fromRune(() => ({ slug, season: seasonNumber })));

  const head = $derived(
    $season && $show
      ? toSeasonHead({
        slug,
        number: seasonNumber,
        show: $show,
        season: $season,
        year: $year,
        poster: $seasonPoster,
      })
      : undefined,
  );

  const extra: ReadonlyArray<AnchoredSection> = $derived([
    {
      id: 'episodes',
      label: countText.word({ count: $episodeCount, unit: 'episodesTitle' }),
      count: $episodeCount,
      content: episodesContent,
      after: 'actors',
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

{#if $season && $show && head}
  <SummaryFrame
    {...head}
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
    cast={$castStatus}
    lists={{
      status: $listsStatus,
      urlOf: (type) =>
        UrlBuilder.titleLists(UrlBuilder.season(slug, seasonNumber), type),
      count: $listsCount,
    }}
    comments={{
      status: $commentsStatus,
      target: { type: 'season', slug: $show.slug, season: $season.number },
    }}
    {extra}
  />
{/if}
