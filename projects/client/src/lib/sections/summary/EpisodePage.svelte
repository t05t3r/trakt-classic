<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import { useEpisode } from '$lib/features/summary/stores/useEpisode.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import type { EpisodePageProps } from './_internal/EpisodePageProps.ts';
  import SummaryFrame from './_internal/SummaryFrame.svelte';
  import { toEpisodeHead } from './_internal/toEpisodeHead.ts';
  import { toEpisodeStatsRows } from './_internal/toEpisodeStatsRows.ts';
  import { toSwitcherEntries } from './_internal/toSwitcherEntries.ts';

  const { slug, season, episode: episodeNumber }: EpisodePageProps = $props();

  const {
    episode,
    show,
    year,
    backdrop,
    seasonPoster,
    stats,
    commentsStatus,
    crew,
    castStatus,
    ratings: episodeRatings,
    earliestReleaseDate,
    episodes,
    neighbours: episodeNeighbours,
    listsStatus,
    listsCount,
  } = useEpisode(
    fromRune(() => ({ slug, season, episode: episodeNumber })),
  );

  const head = $derived(
    $episode && $show
      ? toEpisodeHead({
        slug,
        season,
        show: $show,
        episode: $episode,
        year: $year,
        backdrop: $backdrop,
        poster: $seasonPoster.src,
      })
      : undefined,
  );
</script>

{#if $episode && $show && head}
  <!-- The poster is the season's, as Classic's, but its corners rate the page's episode. -->
  <SummaryFrame
    {...head}
    neighbours={{
      ...$episodeNeighbours,
      previousLabel: m.button_label_previous_episode(),
      nextLabel: m.button_label_next_episode(),
    }}
    stats={$stats}
    ratings={{
      rating: $episodeRatings,
      earliestReleaseDate: $earliestReleaseDate,
    }}
    overview={{
      rows: toEpisodeStatsRows({ episode: $episode, show: $show, crew: $crew }),
      overview: $episode.overview,
    }}
    switcher={{
      label: m.label_switcher_episode(),
      entries: toSwitcherEntries({
        type: 'episode',
        slug,
        season,
        episodes: $episodes,
        current: episodeNumber,
      }),
    }}
    cast={$castStatus}
    lists={{
      status: $listsStatus,
      urlOf: (type) =>
        UrlBuilder.titleLists(
          UrlBuilder.episode(slug, season, episodeNumber),
          type,
        ),
      count: $listsCount,
    }}
    comments={{
      status: $commentsStatus,
      target: {
        type: 'episode',
        slug: $show.slug,
        season: $episode.season,
        episode: $episode.number,
      },
    }}
  />
{/if}
