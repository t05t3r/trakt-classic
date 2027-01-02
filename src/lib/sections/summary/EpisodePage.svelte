<script lang="ts">
  import * as m from '#lib/features/i18n/messages.ts';
  import { useEpisode } from '#lib/features/summary/stores/useEpisode.ts';
  import { fromRune } from '#lib/utils/store/fromRune.svelte.ts';
  import type { EpisodePageProps } from './_internal/EpisodePageProps.ts';
  import SummaryFrame from './_internal/SummaryFrame.svelte';
  import { toEpisodeStatsRows } from './_internal/toEpisodeStatsRows.ts';
  import { toSwitcherEntries } from './_internal/toSwitcherEntries.ts';
  import { toTitleHead } from './_internal/toTitleHead.ts';

  const { slug, season, episode: episodeNumber }: EpisodePageProps = $props();

  const {
    episode,
    show,
    seasonPoster,
    stats,
    commentsStatus,
    crew,
    peopleStatus,
    ratings: episodeRatings,
    earliestReleaseDate,
    episodes,
    neighbours: episodeNeighbours,
    listsStatus,
    listsCount,
  } = useEpisode(
    fromRune(() => ({ slug, season, episode: episodeNumber })),
  );

  const address = $derived(
    { type: 'episode', slug, season, episode: episodeNumber } as const,
  );

  const title = $derived(
    $episode && $show
      ? toTitleHead({
        type: 'episode',
        address,
        entry: { episode: $episode, show: $show },
        seasonPoster: $seasonPoster,
      })
      : undefined,
  );
</script>

{#if $episode && $show && title}
  <!-- The poster is the season's, as Classic's, but its corners rate the page's episode. -->
  <SummaryFrame
    {...title.head}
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
    people={$peopleStatus}
    lists={{
      status: $listsStatus,
      count: $listsCount,
    }}
    comments={{ status: $commentsStatus, target: address }}
  />
{/if}
