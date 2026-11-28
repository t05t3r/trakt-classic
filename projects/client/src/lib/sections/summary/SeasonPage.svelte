<script lang="ts">
  import { resolve } from '$app/paths';
  import * as m from '$lib/features/i18n/messages.ts';
  import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
  import EpisodesBlock from '$lib/features/summary/components/EpisodesBlock.svelte';
  import {
    type SeasonParams,
    useSeason,
  } from '$lib/features/summary/stores/useSeason.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import { seasonLabel } from '$lib/utils/intl/seasonLabel.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import SummaryFrame from './_internal/SummaryFrame.svelte';
  import type { AnchoredSection } from './_internal/SummaryFrameProps.ts';
  import { toExternalLinks } from './_internal/toExternalLinks.ts';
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
  } = useSeason(fromRune(() => ({ slug, season: seasonNumber })));

  const showHref = $derived(UrlBuilder.show(slug));

  const title = $derived(seasonLabel(seasonNumber));
  const posterTitle = $derived(seasonLabel(seasonNumber, $show?.title));

  const media = $derived(
    $season && $show
      ? toMediaCard({ type: 'season', show: $show, season: $season }).target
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

{#snippet breadcrumb()}
  {#if $show}
    <a href={resolve(showHref)}>{$show.title}</a>
  {/if}
{/snippet}

{#snippet episodesContent()}
  {#if $show}
    <EpisodesBlock
      show={$show}
      status={$episodesStatus}
      count={$episodeCount}
    />
  {/if}
{/snippet}

{#if $season && $show && media}
  <SummaryFrame
    {media}
    pageTitle={m.page_title_season({ show: $show.title, season: title })}
    hero={{
      backdrop: $show.cover.url.full,
      title,
      year: $year,
      yearZoned: true,
      certification: $show.certification,
      breadcrumb,
    }}
    neighbours={{
      ...$seasonNeighbours,
      previousLabel: m.button_label_previous_season(),
      nextLabel: m.button_label_next_season(),
    }}
    poster={{ src: $seasonPoster, title: posterTitle, href: showHref }}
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
    links={toExternalLinks({
      type: 'season',
      imdbId: $show.imdbId,
      tmdbId: $show.tmdbId,
      season: $season.number,
    })}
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
    lists={$listsStatus}
    comments={{
      status: $commentsStatus,
      target: { type: 'season', slug: $show.slug, season: $season.number },
    }}
    {extra}
  />
{/if}
